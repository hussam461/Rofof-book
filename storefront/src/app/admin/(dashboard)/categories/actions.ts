"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";
import { removeStoreImageIfUnreferenced } from "@/lib/supabase/storage-cleanup";
import {
  getStoreImageExtension,
  hasValidStoreImageSignature,
  MAX_STORE_IMAGE_BYTES,
} from "@/lib/supabase/upload-validation";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";
import { getCategoryDescendantIds } from "@/lib/storefront/category-tree";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MAX_NAME_LENGTH = 120;

export type CategoryActionState = { message: string | null };

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function readSortOrder(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number <= 2_147_483_647 ? number : null;
}

function categorySaveMessage(code?: string) {
  if (code === "23505") return "تعذّر الحفظ لأن هذا الرابط مستخدم في عنصر آخر.";
  if (code === "23514") return "تعذّر الحفظ لأن ترتيب التصنيفات غير صالح أو تجاوزت الشجرة مستويين.";
  return "تعذّر حفظ التصنيف. تحقق من الاتصال بقاعدة التطوير وحاول مجددًا.";
}

export async function saveAdminCategory(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireStoreAdmin();

  const id = readText(formData, "id");
  const name = readText(formData, "name");
  const requestedParentId = readText(formData, "parent_category_id") || null;
  const sortOrder = readSortOrder(readText(formData, "sort_order"));
  const isPublished = formData.get("is_published") === "on";
  const removeImage = formData.get("remove_image") === "on";
  const imageValue = formData.get("image");
  const submittedImageFile = imageValue instanceof File && imageValue.size > 0 ? imageValue : null;
  const imageFile = requestedParentId ? submittedImageFile : null;

  if (id && !UUID_PATTERN.test(id)) return { message: "معرّف التصنيف غير صالح." };
  if (requestedParentId && !UUID_PATTERN.test(requestedParentId)) return { message: "التصنيف الأب غير صالح." };
  if (!name || name.length > MAX_NAME_LENGTH) return { message: `أدخل اسمًا لا يتجاوز ${MAX_NAME_LENGTH} حرفًا.` };
  if (sortOrder === null) return { message: "أدخل ترتيبًا صحيحًا يبدأ من صفر." };
  if (imageFile) {
    if (imageFile.size > MAX_STORE_IMAGE_BYTES) return { message: "يجب ألا يتجاوز حجم الصورة 2 ميجابايت." };
    if (!getStoreImageExtension(imageFile.type)) return { message: "الصيغ المدعومة للصورة هي JPG وPNG وWebP." };
    if (!(await hasValidStoreImageSignature(imageFile))) return { message: "محتوى الملف لا يطابق صيغة صورة مدعومة." };
  }

  const supabase = await createSupabaseAuthServerClient();
  const [categoryResult, existingResult] = await Promise.all([
    supabase.from("categories").select("id,name,parent_category_id,is_published,sort_order"),
    id
      ? supabase.from("categories").select("id,image_path,parent_category_id").eq("id", id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (categoryResult.error) return { message: "تعذّر التحقق من شجرة التصنيفات." };
  if (existingResult.error) return { message: "تعذّر تحميل التصنيف قبل التعديل." };
  if (id && !existingResult.data) return { message: "لم يتم العثور على التصنيف المطلوب." };

  const categories = categoryResult.data;
  const current = existingResult.data;
  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  if (requestedParentId && !categoriesById.has(requestedParentId)) return { message: "التصنيف الأب المحدد غير موجود." };
  if (id && requestedParentId === id) return { message: "لا يمكن جعل التصنيف أبًا لنفسه." };

  const requestedParent = requestedParentId ? categoriesById.get(requestedParentId) : null;
  if (requestedParent?.parent_category_id) {
    return { message: "يمكن إضافة التصنيف تحت قسم رئيسي فقط، ولا يمكن إنشاء مستوى ثالث." };
  }

  const descendants = id ? getCategoryDescendantIds(categories, id) : new Set<string>();
  if (id) {
    if (requestedParentId && descendants.has(requestedParentId)) {
      return { message: "لا يمكن نقل التصنيف إلى أحد تصنيفاته الفرعية." };
    }
    if (requestedParentId && descendants.size > 0) {
      return { message: "انقل التصنيفات الفرعية أولًا؛ لا يمكن وضع قسم يحتوي تصنيفات تحت قسم آخر." };
    }
  }

  const candidateParents = categoriesById;
  const hasPublishedDescendant = categories.some((category) => category.is_published && descendants.has(category.id));
  if (!isPublished && hasPublishedDescendant) {
    return { message: "انشر التصنيفات الفرعية أو انقلها قبل إلغاء نشر هذا التصنيف." };
  }

  if (requestedParentId && (isPublished || hasPublishedDescendant)) {
    let parentId: string | null = requestedParentId;
    const visited = new Set<string>();
    while (parentId) {
      if (visited.has(parentId)) return { message: "توجد دورة في شجرة التصنيفات. أعد اختيار التصنيف الأب." };
      visited.add(parentId);
      const parent = candidateParents.get(parentId);
      if (!parent) return { message: "التصنيف الأب المحدد غير موجود." };
      if (!parent.is_published) {
        return { message: "انشر التصنيف الأب أولًا قبل نشر هذا التصنيف أو نقل تصنيفات منشورة تحته." };
      }
      parentId = parent.parent_category_id;
    }
  }

  let uploadedImagePath: string | null = null;
  let imagePath = requestedParentId && current?.parent_category_id ? current.image_path : null;
  if (imageFile) {
    const extension = getStoreImageExtension(imageFile.type);
    if (!extension) return { message: "صيغة الصورة غير مدعومة." };
    uploadedImagePath = `categories/${crypto.randomUUID()}.${extension}`;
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
    parent_category_id: requestedParentId,
    sort_order: sortOrder,
    is_published: isPublished,
    image_path: imagePath,
  };

  const saveResult = current
    ? await supabase.from("categories").update(values).eq("id", current.id).select("id").maybeSingle()
    : await supabase.from("categories").insert({ ...values, slug: "" }).select("id").single();

  if (saveResult.error || !saveResult.data) {
    if (uploadedImagePath) await supabase.storage.from(STORE_COVERS_BUCKET).remove([uploadedImagePath]);
    return { message: categorySaveMessage(saveResult.error?.code) };
  }

  if (current?.image_path && current.image_path !== imagePath) {
    await removeStoreImageIfUnreferenced(supabase, current.image_path);
  }

  updateTag(STOREFRONT_CACHE_TAGS.categories);
  updateTag(STOREFRONT_CACHE_TAGS.products);
  updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteAdminCategory(
  _previousState: CategoryActionState,
  formData: FormData,
): Promise<CategoryActionState> {
  await requireStoreAdmin();
  const id = readText(formData, "id");
  if (!UUID_PATTERN.test(id)) return { message: "معرّف التصنيف غير صالح." };

  const supabase = await createSupabaseAuthServerClient();
  const [category, children, assignments] = await Promise.all([
    supabase.from("categories").select("id,image_path").eq("id", id).maybeSingle(),
    supabase.from("categories").select("id").eq("parent_category_id", id).limit(1),
    supabase.from("category_products").select("product_id").eq("category_id", id).limit(1),
  ]);

  if (category.error || children.error || assignments.error) {
    return { message: "تعذّر التحقق من التصنيف قبل حذفه." };
  }
  if (!category.data) return { message: "لم يتم العثور على التصنيف المطلوب." };
  if (children.data.length) return { message: "انقل التصنيفات الفرعية أو احذفها أولًا." };
  if (assignments.data.length) return { message: "أزل المنتجات المرتبطة بهذا التصنيف أولًا." };

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { message: "تعذّر حذف التصنيف. أعد تحميل الصفحة وحاول مجددًا." };

  if (category.data.image_path) {
    await removeStoreImageIfUnreferenced(supabase, category.data.image_path);
  }

  updateTag(STOREFRONT_CACHE_TAGS.categories);
  updateTag(STOREFRONT_CACHE_TAGS.products);
  updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}
