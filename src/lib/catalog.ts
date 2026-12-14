import { API_URL } from "@/lib/auth";
import type { Book } from "@/data/books";

// Covers are served through this site (/files/...), so the browser never
// talks to the backend directly and never meets http/https problems.
const FILES_URL = "/files/";

export type Group = { id: string; label: string; categories: string[] };

export type Offer = {
  id: number;
  title: string;
  applies_to: string;
  discount_percent: number;
  starts_on: string;
  ends_on: string;
  description: string | null;
};

export type EventItem = {
  id: number;
  title: string;
  event_date: string;
  event_time: string;
  location: string;
  description: string | null;
};

// weekday: 0 = Saturday ... 6 = Friday
export type StoreHour = {
  weekday: number;
  opens_at: string;
  closes_at: string;
  is_closed: boolean;
};

// Public GET to Laravel. Returns null if the backend is down or answers an error.
async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
// Works whether Laravel sends cover_path ("covers/a.jpg") or cover_url
// (".../storage/covers/a.jpg"): both become "/files/covers/a.jpg".
function coverOf(b: any): string | null {
  if (b.cover_path) return FILES_URL + String(b.cover_path).replace(/^\/+/, "");

  if (b.cover_url) {
    const url = String(b.cover_url);
    const i = url.indexOf("/storage/");
    if (i >= 0) return FILES_URL + url.slice(i + "/storage/".length);
  }

  return null;
}

// All the gallery images, main one first. Falls back to the cover for old books.
function imagesOf(b: any): string[] {
  const list: string[] = Array.isArray(b.images)
    ? b.images
        .filter((i: any) => i?.path)
        .map((i: any) => FILES_URL + String(i.path).replace(/^\/+/, ""))
    : [];
  if (list.length) return list;

  const cover = coverOf(b);
  return cover ? [cover] : [];
}

// Laravel returns decimals as strings ("350.00"), so every number goes through Number()
function toBook(b: any): Book {
  return {
    id: String(b.id),
    title: b.title,
    author: b.author,
    category: b.category?.name ?? "",
    rating: Number(b.rating ?? 0),
    price: Number(b.price ?? 0),
    description: b.description ?? "",
    details: b.details || b.description || "",
    pages: Number(b.pages ?? 0),
    language: b.language ?? "",
    year: Number(b.year ?? 0),
    publisher: b.publisher ?? "",
    coverUrl: coverOf(b),
    images: imagesOf(b),
  };
}

export async function getBooks(): Promise<Book[]> {
  const data = await get<any[]>("/books");
  return (data ?? []).map(toBook);
}

// Note: opening a book page does NOT count a view (the ViewCounter does it once per browser)
export async function getBook(id: string): Promise<Book | null> {
  if (!/^\d+$/.test(id)) return null;
  const data = await get<any>(`/books/${id}`);
  return data ? toBook(data) : null;
}

export async function getGroups(): Promise<Group[]> {
  const data = await get<any[]>("/categories");
  return (data ?? []).map((g) => ({
    id: g.slug,
    label: g.label,
    categories: (g.categories ?? []).map((c: any) => c.name),
  }));
}

export async function getOffers(): Promise<Offer[]> {
  return (await get<Offer[]>("/offers")) ?? [];
}

export async function getEvents(): Promise<EventItem[]> {
  return (await get<EventItem[]>("/events")) ?? [];
}

export async function getStoreHours(): Promise<StoreHour[]> {
  return (await get<StoreHour[]>("/store-hours")) ?? [];
}