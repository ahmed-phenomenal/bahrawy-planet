import { cache } from "react";
import { cookies } from "next/headers";
import { API_URL } from "@/lib/auth";

// A separate cookie from the staff one, so an admin and a customer never overwrite each other
export const CUSTOMER_COOKIE = "customer_token";
export const CUSTOMER_MAX_AGE = 60 * 60 * 24 * 30; // same 30 days as the Laravel token

export type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  cartCount: number;
};

export async function getCustomerToken() {
  const store = await cookies();
  return store.get(CUSTOMER_COOKIE)?.value ?? null;
}

// Server-side fetch to Laravel with the customer's token
export async function customerFetch(path: string, init: RequestInit = {}) {
  const token = await getCustomerToken();
  return fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
}

// Cached per request: the layout and the page together cost one API call
export const getCustomer = cache(async (): Promise<Customer | null> => {
  const token = await getCustomerToken();
  if (!token) return null;

  try {
    const res = await customerFetch("/customer/me");
    if (!res.ok) return null;

    const { user } = await res.json();
    if (!user?.id) return null;

    return {
      id: String(user.id),
      name: user.name,
      email: user.email ?? null,
      phone: user.phone ?? null,
      cartCount: Number(user.cart_count ?? 0),
    };
  } catch {
    return null;
  }
});