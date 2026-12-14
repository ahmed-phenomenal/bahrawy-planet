import { apiFetch } from "@/lib/api";
import {
  EMPTY_SUMMARY,
  toStaffBook,
  toStaffProduct,
  type SaleRow,
  type SalesSummary,
  type StaffBook,
} from "@/lib/saleTypes";

async function loadList(
  path: string,
  convert: (row: unknown) => StaffBook
): Promise<StaffBook[]> {
  try {
    const res = await apiFetch(path);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data.map(convert) : [];
  } catch {
    return [];
  }
}

// Books and the other 3 types (gifts, toys, accessories) with their storage count
export async function loadStaffBooks(): Promise<StaffBook[]> {
  const [books, products] = await Promise.all([
    loadList("/staff/books", toStaffBook),
    loadList("/staff/products", toStaffProduct),
  ]);
  return [...books, ...products];
}

// query example: "" or "?date=2026-11-22"
export async function loadSales(
  query = ""
): Promise<{ sales: SaleRow[]; summary: SalesSummary }> {
  try {
    const res = await apiFetch(`/sales${query}`);
    if (!res.ok) return { sales: [], summary: EMPTY_SUMMARY };
    const data = await res.json();
    return {
      sales: (data.sales ?? []) as SaleRow[],
      summary: { ...EMPTY_SUMMARY, ...(data.summary ?? {}) },
    };
  } catch {
    return { sales: [], summary: EMPTY_SUMMARY };
  }
}