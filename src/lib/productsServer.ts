import { API_URL } from "@/lib/auth";
import { toProduct, type Product } from "@/lib/productTypes";

// One product for its detail page. Opening it does NOT count a view (ProductViewCounter does)
export async function getProduct(id: string): Promise<Product | null> {
  if (!/^\d+$/.test(id)) return null;
  try {
    const res = await fetch(`${API_URL}/products/${id}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return toProduct(await res.json());
  } catch {
    return null;
  }
}