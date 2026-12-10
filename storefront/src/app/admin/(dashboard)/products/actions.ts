"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";
import { removeStoreImageIfUnreferenced } from "@/lib/supabase/storage-cleanup";
import {
  getStoreImageExtension,
  hasValidStoreImageSignature,
  MAX_STORE_IMAGE_BYTES,
} from "@/lib/supabase/upload-validation";

const MAX_TITLE_LENGTH = 160;
const MAX_AUTHOR_LENGTH = 120;
const MAX_DESCRIPTION_LENGTH = 8000;
const MAX_BADGE_LENGTH = 32;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export type ProductSaveState = {
  message: string | null;
  savedProductId?: string;
};

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function parseOptionalInteger(value: string, minimum: number, maximum: number) {
  if (!value) return { valid: true, value: null } as const;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= minimum && number <= maximum
    ? { valid: true, value: number } as const
    : { valid: false, value: null } as const;
}

function parsePrice(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const price = Number(value);
  return Number.isSafeInteger(price) ? price : null;
}

function parseDiscount(value: string) {
  if (!/^(?:\d+(?:\.\d{1,2})?)?$/.test(value)) return null;
  const discount = value ? Number(value) : 0;
  return Number.isFinite(discount) && discount >= 0 && discount <= 100 ? discount : null;
}

function haveSameIds(left: readonly string[], right: readonly string[]) {
  const rightIds = new Set(right);
  return left.length === right.length && rightIds.size === right.length && left.every((id) => rightIds.has(id));
}

function getProductSaveMessage(errorCode?: string) {
  if (errorCode === "23505") return "تعذّر حفظ المنتج بسبب تعارض في الرابط. أعد المحاولة أو غيّر العنوان.";
  if (errorCode === "23514" || errorCode === "22023") return "بعض بيانات المنتج لا تطابق القيود المطلوبة.";
  return "تعذّر حفظ المنتج. تحقق من الاتصال بقاعدة التطوير وحاول مجددًا.";
}

export async function saveAdminProduct(
  _previousState: ProductSaveState,
  formData: FormData,
): Promise<ProductSaveState> {
  await requireStoreAdmin();

  const id = readText(formData, "id");
  const title = readText(formData, "title");
  const author = readText(formData, "author");
  const description = readText(formData, "description");
  const badge = readText(formData, "promo_badge_label");
  const publicationYear = parseOptionalInteger(readText(formData, "publication_year"), 1, 9999);
  const pageCount = parseOptionalInteger(readText(formData, "page_count"), 1, Number.MAX_SAFE_INTEGER);
  const basePrice = parsePrice(readText(formData, "base_price_yer"));
  const discount = parseDiscount(readText(formData, "discount_percent"));
  const isPublished = formData.get("is_published") === "on";
  const isAvailable = formData.get("is_available") === "on";
  const coverValue = formData.get("cover");
  const coverFile = coverValue instanceof File && coverValue.size > 0 ? coverValue : null;
  const rawCategoryIds = formData.getAll("category_ids");
  if (rawCategoryIds.some((value) => typeof value !== "string")) {
    return { message: "تتضمن اختيارات التصنيفات قيمة غير صالحة." };
  }
  const categoryIds = rawCategoryIds.map((value) => String(value).trim());

  if (id && !UUID_PATTERN.test(id)) return { message: "معرّف المنتج غير صالح." };
  if (categoryIds.some((categoryId) => !UUID_PATTERN.test(categoryId))) return { message: "أحد معرّفات التصنيفات غير صالح." };
  if (new Set(categoryIds).size !== categoryIds.length) return { message: "لا يمكن اختيار التصنيف نفسه أكثر من مرة." };
  if (!title || title.length > MAX_TITLE_LENGTH) {
    return { message: `أدخل اسمًا للمنتج لا يتجاوز ${MAX_TITLE_LENGTH} حرفًا.` };
  }
  if (author.length > MAX_AUTHOR_LENGTH || description.length > MAX_DESCRIPTION_LENGTH || badge.length > MAX_BADGE_LENGTH) {
    return { message: "تجاوز أحد الحقول الحد الأقصى المسموح به." };
  }
  if (basePrice === null) return { message: "أدخل سعرًا صحيحًا بالريال اليمني دون كسور." };
  if (discount === null) return { message: "أدخل خصمًا بين 0 و100 وبحد أقصى منزلتين عشريتين." };
  if (!publicationYear.valid || !pageCount.valid) return { message: "تحقق من سنة النشر وعدد الصفحات." };

  const submittedType = readText(formData, "product_type");
  if (!id && submittedType !== "book" && submittedType !== "series") {
    return { message: "اختر نوع المنتج." };
  }

  if (coverFile) {
    if (coverFile.size > MAX_STORE_IMAGE_BYTES) return { message: "يجب ألا يتجاوز حجم الغلاف 2 ميجابايت." };
    if (!getStoreImageExtension(coverFile.type)) return { message: "الصيغ المدعومة للغلاف هي JPG وPNG وWebP." };
    if (!(await hasValidStoreImageSignature(coverFile))) return { message: "محتوى الملف لا يطابق صيغة صورة مدعومة." };
  }

  const supabase = await createSupabaseAuthServerClient();

  if (categoryIds.length) {
    const { data: selectedCategories, error } = await supabase
      .from("categories")
      .select("id")
      .in("id", categoryIds);
    if (error) return { message: "تعذّر التحقق من التصنيفات المحددة." };
    if (selectedCategories.length !== categoryIds.length) return { message: "أحد التصنيفات المحددة لم يعد متاحًا." };
  }

  let existingProduct: { id: string; cover_path: string | null } | null = null;
  let existingCategoryIds: string[] = [];
  if (id) {
    const { data, error } = await supabase
      .from("products")
      .select("id,cover_path")
      .eq("id", id)
      .maybeSingle();

    if (error) return { message: "تعذّر تحميل المنتج قبل التعديل." };
    if (!data) return { message: "لم يتم العثور على المنتج المطلوب." };
    existingProduct = data;

    const { data: categoryLinks, error: categoryError } = await supabase
      .from("category_products")
      .select("category_id")
      .eq("product_id", id)
      .order("category_id");
    if (categoryError) return { message: "تعذّر تحميل تصنيفات المنتج قبل التعديل." };
    existingCategoryIds = categoryLinks.map((link) => link.category_id);
  }

  let uploadedCoverPath: string | null = null;
  let coverPath = existingProduct?.cover_path ?? null;

  if (coverFile) {
    const extension = getStoreImageExtension(coverFile.type);
    if (!extension) return { message: "صيغة الغلاف غير مدعومة." };
    uploadedCoverPath = `products/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from(STORE_COVERS_BUCKET).upload(uploadedCoverPath, coverFile, {
      cacheControl: "3600",
      contentType: coverFile.type,
      upsert: false,
    });

    if (error) return { message: "تعذّر رفع الغلاف. تحقق من صلاحيات التخزين وحاول مجددًا." };
    coverPath = uploadedCoverPath;
  }

  if (isPublished && !coverPath) {
    if (uploadedCoverPath) await supabase.storage.from(STORE_COVERS_BUCKET).remove([uploadedCoverPath]);
    return { message: "أضف غلافًا قبل نشر المنتج." };
  }

  const productValues = {
    title,
    author: author || null,
    description: description || null,
    publication_year: publicationYear.value,
    page_count: pageCount.value,
    base_price_yer: basePrice,
    discount_percent: discount,
    promo_badge_label: badge || null,
    cover_path: coverPath,
    is_available: isAvailable,
    is_published: isPublished,
  };

  let saveError: { code?: string } | null = null;
  let savedProductId: string | null = existingProduct?.id ?? null;
  if (existingProduct) {
    const { data, error } = await supabase
      .from("products")
      .update(productValues)
      .eq("id", existingProduct.id)
      .select("id")
      .maybeSingle();
    saveError = error;
    if (!error && !data) saveError = { code: "PGRST116" };
  } else {
    const { data, error } = await supabase.from("products").insert({
      ...productValues,
      slug: "",
      product_type: submittedType,
    }).select("id").single();
    saveError = error;
    savedProductId = data?.id ?? null;
  }

  if (saveError) {
    if (uploadedCoverPath) await supabase.storage.from(STORE_COVERS_BUCKET).remove([uploadedCoverPath]);
    return { message: getProductSaveMessage(saveError.code) };
  }

  if (!savedProductId) {
    if (uploadedCoverPath) await supabase.storage.from(STORE_COVERS_BUCKET).remove([uploadedCoverPath]);
    return { message: "تم حفظ المنتج لكن تعذّر تأكيد معرّفه. أعد تحميل الصفحة قبل المتابعة." };
  }

  const categoryAssignmentsChanged = existingProduct
    ? !haveSameIds(existingCategoryIds, categoryIds)
    : categoryIds.length > 0;
  const categoryResult = categoryAssignmentsChanged
    ? await supabase.rpc("set_product_categories", {
        p_product_id: savedProductId,
        p_category_ids: categoryIds,
      })
    : { error: null };
  if (categoryResult.error) {
    // Keep the previous cover until the category write succeeds too.
    updateTag(STOREFRONT_CACHE_TAGS.products);
    updateTag(STOREFRONT_CACHE_TAGS.categories);
    revalidatePath("/admin/products");
    return {
      message: "حُفظت بيانات المنتج، لكن تعذّر تحديث تصنيفاته. أعد المحاولة؛ روابط التصنيفات السابقة بقيت كما هي.",
      savedProductId,
    };
  }

  if (uploadedCoverPath && existingProduct?.cover_path) {
    await removeStoreImageIfUnreferenced(supabase, existingProduct.cover_path);
  }

  updateTag(STOREFRONT_CACHE_TAGS.products);
  updateTag(STOREFRONT_CACHE_TAGS.categories);
  updateTag(STOREFRONT_CACHE_TAGS.editorialCollections);
  revalidatePath("/admin/products");
  if (id) revalidatePath(`/admin/products/${id}`);
  redirect("/admin/products");
}
