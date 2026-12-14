import type { ProductType } from "@/lib/categories";

export const DELIVERY_FEE = 50;

export type StaffBook = {
  id: number;
  type: ProductType; // books, gifts, toys, accessories
  title: string;
  author: string;
  category: string;
  price: number;
  stock: number;
};

export type SaleRow = {
  id: number;
  book_id: number | null;
  product_id?: number | null;
  type?: ProductType;
  title: string | null;
  quantity: number;
  unit_price: number;
  channel: "spot" | "delivery";
  address: string | null;
  delivery_fee: number;
  voucher_code: string | null;
  discount_amount: number;
  total: number;
  sold_by: string;
  login_id: string | null;
  date: string;
  time: string;
};

export type SalesSummary = {
  orders: number;
  revenue: number;
  delivery_fees: number;
  discounts: number;
  delivery_orders: number;
  spot_orders: number;
};

export const EMPTY_SUMMARY: SalesSummary = {
  orders: 0,
  revenue: 0,
  delivery_fees: 0,
  discounts: 0,
  delivery_orders: 0,
  spot_orders: 0,
};

/* eslint-disable @typescript-eslint/no-explicit-any */
// Laravel decimals can arrive as strings, so every number goes through Number()
export function toStaffBook(b: any): StaffBook {
  return {
    id: Number(b.id),
    type: "books",
    title: String(b.title ?? ""),
    author: String(b.author ?? ""),
    category: b.category?.name ?? "",
    price: Number(b.price ?? 0),
    stock: Number(b.stock_quantity ?? 0),
  };
}

// Bags & gifts, toys and accessories have no author or category
export function toStaffProduct(p: any): StaffBook {
  const type: ProductType =
    p.type === "toys" || p.type === "accessories" ? p.type : "gifts";
  return {
    id: Number(p.id),
    type,
    title: String(p.title ?? ""),
    author: "",
    category: "",
    price: Number(p.price ?? 0),
    stock: Number(p.stock_quantity ?? 0),
  };
}

export function errorMessage(data: any) {
  const first = data?.errors
    ? (Object.values(data.errors) as string[][])[0]?.[0]
    : null;
  return first ?? data?.message ?? data?.error ?? "Something went wrong.";
}