import type { ProductType } from "@/lib/categories";

// Plus / minus on the stock of a book or a product.
// Tells the rest of the admin (the red circle) to reload.
export async function adjustStock(
  id: number,
  delta: number,
  type: ProductType = "books"
): Promise<{ ok: boolean; inStock?: number; message?: string }> {
  const base = type === "books" ? "books" : "products";
  try {
    const res = await fetch(`/api/backend/admin/${base}/${id}/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const first = data?.errors
        ? (Object.values(data.errors) as string[][])[0]?.[0]
        : null;
      return { ok: false, message: first ?? data?.message ?? "Something went wrong." };
    }
    window.dispatchEvent(new Event("bp-stock-changed"));
    return { ok: true, inStock: Number(data.in_stock) };
  } catch {
    return { ok: false, message: "Could not reach the server." };
  }
}