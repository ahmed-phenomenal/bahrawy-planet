import type { ProductType } from "@/lib/categories";

export type Product = {
  id: number;
  type: ProductType; // gifts, toys, accessories
  title: string;
  description: string;
  price: number;
  images: string[]; // main image first
};

// Covers are served through this site (/files/...), same as the books
const FILES_URL = "/files/";

/* eslint-disable @typescript-eslint/no-explicit-any */
// Laravel decimals can arrive as strings, so the price goes through Number()
export function toProduct(p: any): Product {
  let images: string[] = Array.isArray(p.images)
    ? p.images
        .filter((i: any) => i?.path)
        .map((i: any) => FILES_URL + String(i.path).replace(/^\/+/, ""))
    : [];

  if (images.length === 0 && p.cover_url) {
    const url = String(p.cover_url);
    const i = url.indexOf("/storage/");
    if (i >= 0) images = [FILES_URL + url.slice(i + "/storage/".length)];
  }

  const type: ProductType =
    p.type === "toys" || p.type === "accessories" ? p.type : "gifts";

  return {
    id: Number(p.id),
    type,
    title: String(p.title ?? ""),
    description: String(p.description ?? ""),
    price: Number(p.price ?? 0),
    images,
  };
}