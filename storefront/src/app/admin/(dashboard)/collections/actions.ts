"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { fetchAllAdminRows, searchAdminCollectionProducts } from "@/lib/supabase/admin-editorial-collections";
import { removeStoreImageIfUnreferenced } from "@/lib/supabase/storage-cleanup";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";
import {
  getStoreImageExtension,
  hasValidStoreImageSignature,
  MAX_STORE_IMAGE_BYTES,
} from "@/lib/supabase/upload-validation";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_NAME_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 1000;

export type EditorialCollectionActionState = {
  message: string | null;
  savedCollectionId?: string;
  savedSlug?: string;
};

export type CollectionProductSearchState = {
  products: Awaited<ReturnType<typeof searchAdminCollectionProducts>>;
  message: string | null;
};

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readSortOrder(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= 2_147_483_647 ? number : null;
}

function haveSameIdsInOrder(left: readonly string[], right: readonly string[]) {
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

function getSaveErrorMessage(code?: string) {
  if (code === "23505") return "تعذّر الحفظ بسبب تعارض في رابط المجموعة. أعد المحاولة.";
  if (code === "23514") return "تعذّر الحفظ لأن قيمة ترتيب المجموعة غير صالحة.";
  return "تعذّر حفظ المجموعة. تحقق من الاتصال بقاعدة التطوير وحاول مجددًا.";
}

export async function searchEditorialCollectionProducts(
  query: string,
): Promise<CollectionProductSearchState> {
  await requireStoreAdmin();
  const normalizedQuery = query.trim();
  if (normalizedQuery.length < 2) return { products: [], message: "اكتب حرفين على الأقل للبحث." };

  try {
    const products = await searchAdminCollectionProducts(normalizedQuery);
    return { products, message: null };
  } catch {
    return { products: [], message: "تعذّر البحث عن المنتجات. أعد المحاولة." };
  }
}

export async function saveAdminEditorialCollection(
  _previousState: EditorialCollectionActionState,
  formData: FormData,
): Promise<EditorialCollectionActionState> {
  await requireStoreAdmin();

  const id = readText(formData, "id");
  const name = readText(formData, "name");
  const description = readText(formData, "description");
  const sortOrder = readSortOrder(readText(formData, "sort_order"));
  const isPublished = formData.get("is_published") === "on";
  const removeImage = formData.get("remove_image") === "on";
  const imageValue = formData.get("image");
  const imageFile = imageValue instanceof File && imageValue.size > 0 ? imageValue : null;
  const rawProductIds = formData.getAll("product_ids");

  if (id && !UUID_PATTERN.test(id)) return { message: "معرّف المجموعة غير صالح." };
  if (!name || name.length > MAX_NAME_LENGTH) return { message: `أدخل اسمًا لا يتجاوز ${MAX_NAME_LENGTH} حرفًا.` };
  if (description.length > MAX_DESCRIPTION_LENGTH) return { message: `يجب ألا يتجاوز الوصف ${MAX_DESCRIPTION_LENGTH} حرفًا.` };
  if (sortOrder === null) return { message: "أدخل ترتيبًا صحيحًا يبدأ من صفر." };
  if (rawProductIds.some((value) => typeof value !== "string")) return { message: "تتضمن اختيارات المنتجات قيمة غير صالحة." };

  const productIds = rawProductIds.map((value) => String(value).trim());
  if (productIds.some((productId) => !UUID_PATTERN.test(productId))) return { message: "أحد معرّفات المنتجات غير صالح." };
  if (new Set(productIds).size !== productIds.length) return { message: "لا يمكن إضافة المنتج نفسه أكثر من مرة." };
  if (isPublished && productIds.length === 0) return { message: "أضف منتجًا واحدًا على الأقل قبل نشر المجموعة." };

  if (imageFile) {
    if (imageFile.size > MAX_STORE_IMAGE_BYTES) return { message: "يجب ألا يتجاوز حجم الصورة 2 ميجابايت." };
    if (!getStoreImageExtension(imageFile.type)) return { message: "الصيغ المدعومة للصورة هي JPG وPNG وWebP." };
    if (!(await hasValidStoreImageSignature(imageFile))) return { message: "محتوى الملف لا يطابق صيغة صورة مدعومة." };
  }

  const supabase = await createSupabaseAuthServerClient();
  const [existingResult, productsResult] = await Promise.all([
    id
      ? supabase.from("editorial_collections").select("id,slug,image_path,is_published").eq("id", id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    productIds.length
      ? supabase.from("products").select("id,is_published").in("id", productIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (existingResult.error) return { message: "تعذّر تحميل المجموعة قبل التعديل." };
  if (id && !existingResult.data) return { message: "لم يتم العثور على المجموعة المطلوبة." };
  if (productsResult.error) return { message: "تعذّر التحقق من المنتجات المحددة." };
  if (productsResult.data.length !== productIds.length) return { message: "أحد المنتجات المحددة لم يعد موجودًا." };
  if (isPublished && !productsResult.data.some((product) => product.is_published)) {
    return { message: "يجب أن تضم المجموعة المنشورة منتجًا منشورًا واحدًا على الأقل." };
  }
  if (isPublished && !imageFile && !existingResult.data?.image_path) {
    return { message: "أضف صورة للمجموعة قبل نشرها." };
  }
  if (isPublished && removeImage && !imageFile) {
    return { message: "لا يمكن نشر المجموعة بدون صورة. اختر صورة جديدة أو احفظها كمسودة." };
  }

  const current = existingResult.data;
  let uploadedImagePath: string | null = null;
  let imagePath = current?.image_path ?? null;
  if (imageFile) {
    const extension = getStoreImageExtension(imageFile.type);
    if (!extension) return { message: "صيغة الصورة غير مدعومة." };
    uploadedImagePath = `editorial-collections/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from(STORE_COVERS_BUCKET).upload(uploadedImagePath, imageFile, {
      cacheControl: "3600",
      contentType: imageFile.type,
      upsert: false,
    });
    if (error) return { message: "تعذّر رفع الصورة. تحقق من صلاحيات التخزين وحاول مجددًا." };
    imagePath = uploadedImagePath;
  } else if (removeImage) {
    imagePath = null;
  }

  const values = {
    name,
    description: description || null,
    image_path: imagePath,
    sort_order: sortOrder,
    // Apply unpublishing immediately; defer publishing until memberships are saved.
    is_published: isPublished ? (current?.is_published ?? false) : false,
  };
  const saveResult = current
    ? await supabase.from("editorial_collections").update(values).eq("id", current.id).select("id,slug").maybeSingle()
    : await supabase.from("editorial_collections").insert({ ...values, slug: "" }).select("id,slug").single();

  if (saveResult.error || !saveResult.data) {
    if (uploadedImagePath) await supabase.storage.from(STORE_COVERS_BUCKET).remove([uploadedImagePath]);
    return { message: getSaveErrorMessage(saveResult.error?.code) };
  }

  const collectionId = saveResult.data.id;
  let currentProductIds: string[] = [];
  try {
    if (current) {
      const currentLinks = await fetchAllAdminRows(
        (from, to) => supabase
          .from("editorial_collection_products")
          .select("product_id,sort_order")
          .eq("editorial_collection_id", collectionId)
          .order("product_id")
          .range(from, to),
        "Unable to load current editorial collection products",
      );
      currentProductIds = currentLinks
        .sort((left, right) => left.sort_order - right.sort_order || left.product_id.localeCompare(right.product_id))
        .map(({ product_id }) => product_id);
    }
  } catch {
    if (current?.image_path && current.image_path !== imagePath) {
      await removeStoreImageIfUnreferenced(supabase, current.image_path);
    }
    updateTag(STOREFRONT_CACHE_TAGS.editorialCollections);
    updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
    return {
      message: "حُفظت بيانات المجموعة، لكن تعذّر تحميل منتجاتها الحالية. أعد المحاولة قبل تغيير المنتجات.",
      savedCollectionId: collectionId,
      savedSlug: saveResult.data.slug,
    };
  }

  const linksChanged = !haveSameIdsInOrder(currentProductIds, productIds);
  if (linksChanged) {
    const { error } = await supabase.rpc("set_editorial_collection_products", {
      p_collection_id: collectionId,
      p_product_ids: productIds,
    });
    if (error) {
      if (current?.image_path && current.image_path !== imagePath) {
        await removeStoreImageIfUnreferenced(supabase, current.image_path);
      }
      updateTag(STOREFRONT_CACHE_TAGS.editorialCollections);
      updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
      revalidatePath("/admin/collections");
      return {
        message: "حُفظت بيانات المجموعة، لكن تعذّر تحديث المنتجات. بقيت الروابط السابقة كما هي.",
        savedCollectionId: collectionId,
        savedSlug: saveResult.data.slug,
      };
    }
  }

  if (isPublished && !current?.is_published) {
    const { error } = await supabase
      .from("editorial_collections")
      .update({ is_published: true })
      .eq("id", collectionId);
    if (error) {
      if (current?.image_path && current.image_path !== imagePath) {
        await removeStoreImageIfUnreferenced(supabase, current.image_path);
      }
      updateTag(STOREFRONT_CACHE_TAGS.editorialCollections);
      updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
      revalidatePath("/admin/collections");
      return {
        message: "حُفظت بيانات المجموعة ومنتجاتها، لكن تعذّر تحديث حالة النشر. أعد المحاولة.",
        savedCollectionId: collectionId,
        savedSlug: saveResult.data.slug,
      };
    }
  }

  if (current?.image_path && current.image_path !== imagePath) {
    await removeStoreImageIfUnreferenced(supabase, current.image_path);
  }

  updateTag(STOREFRONT_CACHE_TAGS.editorialCollections);
  updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
  revalidatePath("/admin/collections");
  revalidatePath("/editorial-collections");
  revalidatePath("/");
  revalidatePath(`/collections/${saveResult.data.slug}`);
  redirect("/admin/collections");
}

export async function deleteAdminEditorialCollection(
  _previousState: EditorialCollectionActionState,
  formData: FormData,
): Promise<EditorialCollectionActionState> {
  await requireStoreAdmin();
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { message: "معرّف المجموعة غير صالح." };

  const supabase = await createSupabaseAuthServerClient();
  const { data: collection, error: collectionError } = await supabase
    .from("editorial_collections")
    .select("id,slug,image_path")
    .eq("id", id)
    .maybeSingle();
  if (collectionError) return { message: "تعذّر التحقق من المجموعة قبل حذفها." };
  if (!collection) return { message: "لم يتم العثور على المجموعة المطلوبة." };

  const { error } = await supabase.from("editorial_collections").delete().eq("id", id);
  if (error) return { message: "تعذّر حذف المجموعة. أعد تحميل الصفحة وحاول مجددًا." };
  if (collection.image_path) await removeStoreImageIfUnreferenced(supabase, collection.image_path);

  updateTag(STOREFRONT_CACHE_TAGS.editorialCollections);
  updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
  revalidatePath("/admin/collections");
  revalidatePath("/editorial-collections");
  revalidatePath("/");
  revalidatePath(`/collections/${collection.slug}`);
  redirect("/admin/collections");
}
