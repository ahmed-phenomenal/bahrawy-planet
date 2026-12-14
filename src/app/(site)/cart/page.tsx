import { redirect } from "next/navigation";
import CartView, { type CartData } from "@/components/CartView/CartView";
import { customerFetch, getCustomer } from "@/lib/customer";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  if (!(await getCustomer())) redirect("/login?next=%2Fcart");

  let cart: CartData = { items: [], count: 0, total: 0 };
  let failed = false;

  try {
    const res = await customerFetch("/customer/cart");
    if (res.ok) cart = await res.json();
    else failed = true;
  } catch {
    failed = true;
  }

  return <CartView cart={cart} failed={failed} />;
}