"use server";

import { createSupabaseServerClient, hasSupabasePublicConfig } from "@/lib/supabase/server";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const PHONE_PATTERN = /^[+0-9][0-9 +()-]{5,28}$/;
const MAX_ORDER_ITEMS = 100;

export type CheckoutActionState = {
  message: string | null;
  orderId: string | null;
};

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function placeStorefrontOrder(
  _previousState: CheckoutActionState,
  formData: FormData,
): Promise<CheckoutActionState> {
  const customerName = readText(formData, "customerName");
  const idempotencyKey = readText(formData, "idempotencyKey");
  const phone = readText(formData, "phone");
  const governorate = readText(formData, "governorate");
  const city = readText(formData, "city");
  const address = readText(formData, "address");
  const deliveryNotes = readText(formData, "deliveryNotes");
  const rawItems = readText(formData, "orderItems");

  if (!UUID_PATTERN.test(idempotencyKey)) {
    return { message: "انتهت صلاحية نموذج الطلب. أعد تحميل الصفحة وحاول مجددًا.", orderId: null };
  }
  if (customerName.length < 2 || customerName.length > 120) {
    return { message: "أدخل اسمًا كاملًا من 2 إلى 120 حرفًا.", orderId: null };
  }
  if (phone.length < 7 || phone.length > 30 || !PHONE_PATTERN.test(phone)) {
    return { message: "أدخل رقم هاتف صحيحًا للتواصل بشأن الطلب.", orderId: null };
  }
  if (!governorate || governorate.length > 100 || !city || city.length > 120) {
    return { message: "تحقق من المحافظة والمدينة أو المديرية.", orderId: null };
  }
  if (address.length < 5 || address.length > 500 || deliveryNotes.length > 1000) {
    return { message: "تحقق من العنوان وملاحظات التوصيل.", orderId: null };
  }

  let parsedItems: unknown;
  try {
    parsedItems = JSON.parse(rawItems);
  } catch {
    return { message: "تعذّر قراءة المنتجات في الطلب. أعد تحميل الصفحة وحاول مجددًا.", orderId: null };
  }

  if (!Array.isArray(parsedItems) || parsedItems.length < 1 || parsedItems.length > MAX_ORDER_ITEMS) {
    return { message: `يجب أن يحتوي الطلب على 1 إلى ${MAX_ORDER_ITEMS} منتجًا.`, orderId: null };
  }

  const items: Array<{ product_id: string; quantity: number; expected_price_yer: number }> = [];
  for (const item of parsedItems) {
    if (
      typeof item !== "object"
      || item === null
      || !("productId" in item)
      || typeof item.productId !== "string"
      || !UUID_PATTERN.test(item.productId)
      || !("quantity" in item)
      || typeof item.quantity !== "number"
      || !Number.isSafeInteger(item.quantity)
      || item.quantity < 1
      || item.quantity > 2_147_483_647
      || !("expectedPrice" in item)
      || typeof item.expectedPrice !== "number"
      || !Number.isSafeInteger(item.expectedPrice)
      || item.expectedPrice < 0
    ) {
      return { message: "توجد كمية أو بيانات منتج غير صالحة في الطلب.", orderId: null };
    }
    items.push({
      product_id: item.productId,
      quantity: item.quantity,
      expected_price_yer: item.expectedPrice,
    });
  }

  if (new Set(items.map(({ product_id }) => product_id)).size !== items.length) {
    return { message: "أزل تكرار المنتجات من السلة ثم أعد المحاولة.", orderId: null };
  }
  if (!hasSupabasePublicConfig()) {
    return { message: "إرسال الطلب غير متاح قبل ربط قاعدة البيانات.", orderId: null };
  }

  const supabase = createSupabaseServerClient();
  const { data: orderId, error } = await supabase.rpc("create_storefront_order", {
    p_idempotency_key: idempotencyKey,
    p_customer_name: customerName,
    p_phone: phone,
    p_governorate: governorate,
    p_city: city,
    p_address: address,
    p_delivery_notes: deliveryNotes,
    p_items: items,
  });

  if (error?.code === "P0002") {
    return {
      message: "أحد المنتجات لم يعد متوفرًا أو غير موجود في قاعدة المتجر. حدّث الصفحة وراجع سلتك.",
      orderId: null,
    };
  }
  if (error?.code === "PZ001") {
    return { message: "تغيّر سعر أحد المنتجات. حدّث الصفحة وراجع الإجمالي قبل إرسال الطلب مجددًا.", orderId: null };
  }
  if (error) {
    return { message: "تعذّر حفظ الطلب. لم تُخصم أي مبالغ؛ أعد المحاولة أو تواصل معنا.", orderId: null };
  }

  return { message: null, orderId };
}
