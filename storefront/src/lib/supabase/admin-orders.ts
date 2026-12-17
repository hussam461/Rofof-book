import "server-only";

import type { Tables } from "@/lib/supabase/database.types";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";

export const ADMIN_ORDER_PAGE_SIZE = 20;

export type AdminOrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type AdminOrderFilters = {
  page: number;
  status: "all" | AdminOrderStatus;
};

export type AdminOrderListItem = Pick<
  Tables<"orders">,
  | "id"
  | "customer_name"
  | "phone"
  | "governorate"
  | "city"
  | "status"
  | "subtotal_yer"
  | "shipping_fee_yer"
  | "created_at"
>;

export type AdminOrderItem = Pick<
  Tables<"order_items">,
  | "id"
  | "product_title"
  | "product_author"
  | "quantity"
  | "unit_price_yer"
  | "sort_order"
>;

export type AdminOrderDetails = Pick<
  Tables<"orders">,
  | "id"
  | "customer_name"
  | "phone"
  | "governorate"
  | "city"
  | "address"
  | "delivery_notes"
  | "payment_method"
  | "status"
  | "subtotal_yer"
  | "shipping_fee_yer"
  | "created_at"
  | "updated_at"
> & { items: AdminOrderItem[] };

const ORDER_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function getAdminOrders(filters: AdminOrderFilters) {
  await requireStoreAdmin();
  const supabase = await createSupabaseAuthServerClient();
  const offset = (filters.page - 1) * ADMIN_ORDER_PAGE_SIZE;

  let query = supabase
    .from("orders")
    .select("id,customer_name,phone,governorate,city,status,subtotal_yer,shipping_fee_yer,created_at")
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(offset, offset + ADMIN_ORDER_PAGE_SIZE);

  if (filters.status !== "all") query = query.eq("status", filters.status);

  const { data, error } = await query;
  if (error) throw new Error(`Unable to load admin orders: ${error.message}`);

  const hasNextPage = data.length > ADMIN_ORDER_PAGE_SIZE;
  return {
    orders: (hasNextPage ? data.slice(0, ADMIN_ORDER_PAGE_SIZE) : data) as AdminOrderListItem[],
    hasNextPage,
    hasPreviousPage: filters.page > 1,
  };
}

export async function getAdminOrderById(id: string): Promise<AdminOrderDetails | null> {
  await requireStoreAdmin();
  if (!ORDER_ID_PATTERN.test(id)) return null;

  const supabase = await createSupabaseAuthServerClient();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id,customer_name,phone,governorate,city,address,delivery_notes,payment_method,status,subtotal_yer,shipping_fee_yer,created_at,updated_at")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(`Unable to load admin order: ${error.message}`);
  if (!order) return null;

  const { data: items, error: itemsError } = await supabase
    .from("order_items")
    .select("id,product_title,product_author,quantity,unit_price_yer,sort_order")
    .eq("order_id", id)
    .order("sort_order")
    .order("id");

  if (itemsError) throw new Error(`Unable to load admin order items: ${itemsError.message}`);

  return { ...order, items };
}
