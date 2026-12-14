"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, ShoppingCart } from "lucide-react";
import { useLang } from "@/components/LangProvider/LangProvider";
import "./AddToCart.css";

type Status = "idle" | "loading" | "added" | "error";

export default function AddToCart({
  bookId,
  signedIn,
}: {
  bookId: number | string;
  signedIn: boolean;
}) {
  const { t } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const autoAdded = useRef(false);

  const goLogin = useCallback(() => {
    // After signing in the visitor comes back here and the book is added for him
    const back = `${pathname}?add=${bookId}`;
    router.push(`/login?next=${encodeURIComponent(back)}`);
  }, [bookId, pathname, router]);

  const add = useCallback(async () => {
    if (!signedIn) return goLogin();

    setStatus("loading");
    setMessage("");

    try {
      const res = await fetch("/api/customer/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book_id: Number(bookId), quantity: 1 }),
      });

      if (res.status === 401) return goLogin();

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setStatus("error");
        setMessage(data?.code === "out_of_stock" ? t.cart.outOfStock : t.cart.addFailed);
        return;
      }

      setStatus("added");
      router.refresh(); // updates the number on the navbar cart
    } catch {
      setStatus("error");
      setMessage(t.cart.addFailed);
    }
  }, [bookId, goLogin, router, signedIn, t]);

  // Back from the login page with ?add=<this book>: finish the add to cart
  useEffect(() => {
    if (!signedIn || autoAdded.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("add") !== String(bookId)) return;

    autoAdded.current = true;
    window.history.replaceState(null, "", pathname);
    void add();
  }, [add, bookId, pathname, signedIn]);

  return (
    <div className="add-cart">
      <button
        type="button"
        className="add-cart-btn"
        onClick={add}
        disabled={status === "loading"}
      >
        <ShoppingCart size={20} />
        {status === "loading" ? t.cart.adding : t.cart.add}
      </button>

      {!signedIn && <p className="add-cart-hint">{t.cart.signInHint}</p>}

      {status === "added" && (
        <p className="add-cart-ok">
          <Check size={16} /> {t.cart.added} <Link href="/cart">{t.cart.viewCart}</Link>
        </p>
      )}
      {message && (
        <p className="add-cart-error" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}