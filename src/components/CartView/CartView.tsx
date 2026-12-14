"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useLang } from "@/components/LangProvider/LangProvider";
import SectionLink from "@/components/SectionLink/SectionLink";
import { formatMoneyL, num } from "@/lib/i18n";
import "./CartView.css";

export type CartItem = {
  id: number;
  book_id: number;
  title: string;
  author: string;
  price: number;
  quantity: number;
  stock: number;
  cover_url: string | null;
};

export type CartData = { items: CartItem[]; count: number; total: number };

const MAX_PER_BOOK = 20;

export default function CartView({
  cart,
  failed = false,
}: {
  cart: CartData;
  failed?: boolean;
}) {
  const { t, lang } = useLang();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function call(id: number, init: RequestInit) {
    setBusy(id);
    setError("");

    try {
      const res = await fetch(`/api/customer/cart/${id}`, {
        ...init,
        headers: { "Content-Type": "application/json" },
      });

      if (res.status === 401) {
        window.location.assign("/login?next=%2Fcart");
        return;
      }
      if (!res.ok) setError(t.cart.updateFailed);
      else startTransition(() => router.refresh());
    } catch {
      setError(t.cart.updateFailed);
    }

    setBusy(null);
  }

  const setQuantity = (item: CartItem, quantity: number) =>
    call(item.id, { method: "PUT", body: JSON.stringify({ quantity }) });
  const remove = (item: CartItem) => call(item.id, { method: "DELETE" });

  return (
    <section className="cart">
      <div className="cart-inner">
        <h1 className="cart-title">{t.cart.title}</h1>

        {failed && <p className="cart-error">{t.cart.loadFailed}</p>}
        {error && (
          <p className="cart-error" role="alert">
            {error}
          </p>
        )}

        {cart.items.length === 0 ? (
          <div className="cart-empty">
            <ShoppingCart size={44} />
            <p>{t.cart.empty}</p>
            <SectionLink section="books" className="cart-browse">
              {t.cart.browse}
            </SectionLink>
          </div>
        ) : (
          <div className="cart-grid">
            <ul className="cart-list">
              {cart.items.map((item) => {
                const disabled = busy === item.id || pending;
                const maxQty = Math.min(MAX_PER_BOOK, Math.max(item.stock, 1));

                return (
                  <li key={item.id} className="cart-item">
                    <Link href={`/books/${item.book_id}`} className="cart-cover">
                      <Image
                        src={item.cover_url ?? "/book.jpg"}
                        alt={item.title}
                        width={84}
                        height={120}
                        unoptimized={Boolean(item.cover_url)}
                      />
                    </Link>

                    <div className="cart-info">
                      <Link href={`/books/${item.book_id}`} className="cart-name" dir="auto">
                        {item.title}
                      </Link>
                      <p className="cart-author" dir="auto">
                        {t.card.by} {item.author}
                      </p>
                      <p className="cart-price">{formatMoneyL(lang, item.price)}</p>

                      <div className="cart-qty" aria-label={t.cart.qty}>
                        <button
                          type="button"
                          onClick={() => setQuantity(item, item.quantity - 1)}
                          disabled={disabled || item.quantity <= 1}
                          aria-label={t.cart.decrease}
                        >
                          <Minus size={16} />
                        </button>
                        <span>{num(lang, item.quantity, { useGrouping: false })}</span>
                        <button
                          type="button"
                          onClick={() => setQuantity(item, item.quantity + 1)}
                          disabled={disabled || item.quantity >= maxQty}
                          aria-label={t.cart.increase}
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="cart-side">
                      <strong>{formatMoneyL(lang, item.price * item.quantity)}</strong>
                      <button
                        type="button"
                        className="cart-remove"
                        onClick={() => remove(item)}
                        disabled={disabled}
                      >
                        <Trash2 size={16} /> {t.cart.remove}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="cart-summary">
              <p className="cart-count">{t.cart.items(cart.count)}</p>
              <div className="cart-total">
                <span>{t.cart.total}</span>
                <strong>{formatMoneyL(lang, cart.total)}</strong>
              </div>
              <p className="cart-note">{t.cart.checkoutSoon}</p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}