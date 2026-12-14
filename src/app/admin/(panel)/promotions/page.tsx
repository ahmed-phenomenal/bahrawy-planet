import PromotionsView, {
  type BookItem,
  type Category,
} from "@/components/admin/PromotionsView/PromotionsView";
import { apiFetch } from "@/lib/api";
import { categoryAr } from "@/lib/categories";

export const dynamic = "force-dynamic";

/* eslint-disable @typescript-eslint/no-explicit-any */
async function load(path: string): Promise<any> {
  try {
    const res = await apiFetch(path);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

function imagesOf(row: any) {
  return [...(row.images ?? [])]
    .sort((x: any, y: any) => Number(x.sort_order ?? 0) - Number(y.sort_order ?? 0))
    .map((i: any) => ({
      id: Number(i.id),
      url: `/files/${String(i.path).replace(/^\/+/, "")}`,
    }));
}

export default async function Page() {
  const [groups, books, products] = await Promise.all([
    load("/categories"),
    load("/admin/books"),
    load("/admin/products"),
  ]);

  const categories: Category[] = (groups ?? []).flatMap((g: any) =>
    (g.categories ?? []).map((c: any) => ({
      id: Number(c.id),
      name: String(c.name),
      ar: categoryAr(String(c.name)),
    }))
  );

  const bookItems: BookItem[] = (books ?? []).map((b: any) => ({
    id: Number(b.id),
    type: "books",
    title: String(b.title ?? ""),
    author: String(b.author ?? ""),
    categoryId: Number(b.category_id ?? b.category?.id ?? 0),
    price: Number(b.price ?? 0),
    stock: Number(b.stock_quantity ?? 0),
    description: String(b.description ?? ""),
    images: imagesOf(b),
  }));

  const productItems: BookItem[] = (products ?? []).map((p: any) => ({
    id: Number(p.id),
    type: String(p.type),
    title: String(p.title ?? ""),
    author: "",
    categoryId: 0,
    price: Number(p.price ?? 0),
    stock: Number(p.stock_quantity ?? 0),
    description: String(p.description ?? ""),
    images: imagesOf(p),
  }));

  // Newest first
  const items = [...bookItems, ...productItems].sort((a, b) => b.id - a.id);

  return <PromotionsView categories={categories} items={items} />;
}