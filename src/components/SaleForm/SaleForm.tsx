"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Bike, Search, ShoppingBag, Store, X } from "lucide-react";
import ItemTypeRadio, {
  ITEM_TYPE_LABELS,
} from "@/components/ItemTypeRadio/ItemTypeRadio";
import type { ProductType } from "@/lib/categories";
import { formatMoney } from "@/lib/money";
import {
  DELIVERY_FEE,
  errorMessage,
  type SaleRow,
  type StaffBook,
} from "@/lib/saleTypes";
import "@/components/admin/admin-common.css";
import "./SaleForm.css";

type Props = {
  books: StaffBook[]; // books and the other 3 types together
  onRecorded?: (sale: SaleRow) => void;
};

type Channel = "spot" | "delivery";

// Red: 0 to 3 copies, yellow: 4 to 7, green: 8 or more
function stockLevel(n: number) {
  return n <= 3 ? "red" : n <= 7 ? "yellow" : "green";
}

export default function SaleForm({ books: initialBooks, onRecorded }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [books, setBooks] = useState<StaffBook[]>(initialBooks);
  const [prevInitial, setPrevInitial] = useState(initialBooks);
  // The server sent fresh items (after router.refresh): use them
  if (prevInitial !== initialBooks) {
    setPrevInitial(initialBooks);
    setBooks(initialBooks);
  }

  const [type, setType] = useState<ProductType>("books");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [quantity, setQuantity] = useState("1");
  const [channel, setChannel] = useState<Channel>("spot");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  const label = ITEM_TYPE_LABELS[type];
  const isBooks = type === "books";

  // Ids are only unique inside one type, so the type is always part of the lookup
  const ofType = books.filter((b) => b.type === type);
  const item = ofType.find((b) => b.id === selectedId) ?? null;
  const qty = Math.max(1, Math.floor(Number(quantity)) || 1);

  const term = search.trim().toLowerCase();
  const visible = ofType.filter(
    (b) =>
      !term ||
      b.title.toLowerCase().includes(term) ||
      b.author.toLowerCase().includes(term) ||
      b.category.toLowerCase().includes(term)
  );

  const subtotal = item ? item.price * qty : 0;
  const deliveryFee = channel === "delivery" ? DELIVERY_FEE : 0;
  const total = item ? subtotal + deliveryFee : 0;

  const changeType = (next: ProductType) => {
    setType(next);
    setSelectedId(null);
    setSearch("");
    setQuantity("1");
    setMessage(null);
  };

  const choose = (id: number) => {
    setSelectedId(id);
    setMessage(null);
    setQuantity("1");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!item) {
      setMessage({ ok: false, text: "Choose an item from the table first." });
      return;
    }
    if (item.stock === 0) {
      setMessage({ ok: false, text: "This item is out of stock." });
      return;
    }
    if (qty > item.stock) {
      setMessage({ ok: false, text: `Only ${item.stock} left.` });
      return;
    }
    if (channel === "delivery" && !address.trim()) {
      setMessage({ ok: false, text: "Enter the delivery address." });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/backend/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: item.type,
          item_id: item.id,
          quantity: qty,
          channel,
          address: channel === "delivery" ? address.trim() : null,
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setMessage({ ok: false, text: errorMessage(data) });
        return;
      }

      // The storage count comes back from the database
      setBooks((prev) =>
        prev.map((b) =>
          b.id === item.id && b.type === item.type
            ? { ...b, stock: Number(data.in_stock) }
            : b
        )
      );
      setMessage({
        ok: true,
        text: `Sale recorded: ${formatMoney(Number(data.sale.total))}`,
      });
      setSelectedId(null);
      setQuantity("1");
      setChannel("spot");
      setAddress("");
      onRecorded?.(data.sale as SaleRow);
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "Could not reach the server." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* ---------- Items available now ---------- */}
      <div className="adm-card sf-card">
        <h2 className="adm-card-title">
          {label} Available ({ofType.length})
        </h2>

        <ItemTypeRadio value={type} onChange={changeType} disabled={busy} />

        <div className="sf-search">
          <Search size={18} />
          <input
            className="adm-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isBooks
                ? "Search by title, author or category..."
                : "Search by title..."
            }
            aria-label="Search items"
          />
        </div>

        <div className="adm-table-wrap sf-table-scroll">
          <table className="adm-table sf-table sf-narrow">
            <thead>
              <tr>
                <th>{isBooks ? "Book" : "Item"}</th>
                {isBooks && <th>Category</th>}
                <th>Price</th>
                <th>Stock</th>
                <th aria-label="Sell" />
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={isBooks ? 5 : 4} className="sf-empty">
                    {ofType.length === 0
                      ? isBooks
                        ? "No books found. Check that the backend is running."
                        : `No ${label.toLowerCase()} added yet.`
                      : "Nothing matches your search."}
                  </td>
                </tr>
              )}
              {visible.map((b) => (
                <tr
                  key={`${b.type}-${b.id}`}
                  className={b.id === selectedId ? "sf-row-selected" : ""}
                >
                  <td>
                    <strong>{b.title}</strong>
                    {isBooks && (
                      <>
                        <br />
                        <small>by {b.author}</small>
                      </>
                    )}
                  </td>
                  {isBooks && <td>{b.category}</td>}
                  <td>{formatMoney(b.price)}</td>
                  <td>
                    {b.stock === 0 ? (
                      <span className="adm-badge adm-badge-red">
                        Out of stock
                      </span>
                    ) : (
                      <span className={`sf-qty ${stockLevel(b.stock)}`}>
                        {b.stock}
                      </span>
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="adm-btn adm-btn-primary sf-sell"
                      disabled={b.stock === 0}
                      onClick={() => choose(b.id)}
                    >
                      <ShoppingBag size={16} />
                      Sell
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ---------- Record a sale ---------- */}
      <div className="adm-card sf-card">
        <h2 className="adm-card-title">Record a Sale</h2>

        <form ref={formRef} onSubmit={submit} className="sf-form">
          <div className="sf-full">
            <span className="adm-label">Selected item</span>
            {item ? (
              <div className="sf-selected">
                <div>
                  <strong>{item.title}</strong>
                  <small>
                    {ITEM_TYPE_LABELS[item.type]} · {formatMoney(item.price)} ·
                    Stock: {item.stock}
                  </small>
                </div>
                <button
                  type="button"
                  className="sf-clear"
                  onClick={() => setSelectedId(null)}
                  aria-label="Clear selected item"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <p className="sf-placeholder">
                Press <strong>Sell</strong> next to an item in the table above.
              </p>
            )}
          </div>

          <div className="adm-field sf-full">
            <label className="adm-label" htmlFor="sale-qty">
              Quantity
            </label>
            <input
              id="sale-qty"
              type="number"
              min="1"
              max={item?.stock || undefined}
              className="adm-input"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>

          <div className="sf-full">
            <span className="adm-label">Sale type</span>
            <div className="sf-channels">
              <button
                type="button"
                className={`sf-channel ${channel === "spot" ? "active" : ""}`}
                onClick={() => setChannel("spot")}
              >
                <Store size={20} />
                On the spot
              </button>
              <button
                type="button"
                className={`sf-channel ${channel === "delivery" ? "active" : ""}`}
                onClick={() => setChannel("delivery")}
              >
                <Bike size={20} />
                Delivery (+{DELIVERY_FEE} EGP)
              </button>
            </div>
          </div>

          {channel === "delivery" && (
            <div className="adm-field sf-full">
              <label className="adm-label" htmlFor="sale-address">
                Delivery address
              </label>
              <textarea
                id="sale-address"
                className="adm-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, building, city..."
                required
              />
            </div>
          )}

          <div className="sf-summary sf-full">
            <div>
              <span>Item{qty > 1 ? ` (x${qty})` : ""}</span>
              <strong>{item ? formatMoney(subtotal) : "-"}</strong>
            </div>
            <div>
              <span>Delivery fee</span>
              <strong>{formatMoney(deliveryFee)}</strong>
            </div>
            <div className="sf-total">
              <span>Total</span>
              <strong>{item ? formatMoney(total) : "-"}</strong>
            </div>
          </div>

          <div className="sf-full sf-actions">
            <button
              type="submit"
              className="adm-btn adm-btn-accent"
              disabled={busy || !item}
            >
              {busy ? "Saving..." : "Record Sale"}
            </button>
            {message && (
              <span className={`sf-message ${message.ok ? "ok" : "error"}`}>
                {message.text}
              </span>
            )}
          </div>
        </form>
      </div>
    </>
  );
}