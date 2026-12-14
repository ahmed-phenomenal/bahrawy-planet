"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Minus, Plus } from "lucide-react";
import { errorMessage } from "@/lib/saleTypes";
import "./LowStockBox.css";

export type LowStockBook = {
  id: number;
  title: string;
  in_stock: number;
  type?: string; // "books" (or missing) or gifts / toys / accessories
};

const LOW = 3;

// Red: 0 to 3 copies, yellow: 4 to 7, green: 8 or more
function level(n: number) {
  return n <= LOW ? "red" : n <= 7 ? "yellow" : "green";
}

export default function LowStockBox({ books }: { books: LowStockBook[] }) {
  // A book stays in the list after it goes above 3, so you can keep pressing
  const [rows, setRows] = useState<LowStockBook[]>(books);
  const [prevBooks, setPrevBooks] = useState(books);
  if (prevBooks !== books) {
    setPrevBooks(books);
    setRows(books);
  }

  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const lowCount = rows.filter((r) => r.in_stock <= LOW).length;

  const change = async (book: LowStockBook, sign: 1 | -1) => {
    if (sign < 0 && book.in_stock <= 0) return;
    setBusyId(book.id);
    setError("");
    try {
      const table = book.type && book.type !== "books" ? "products" : "books";
      const res = await fetch(`/api/backend/admin/${table}/${book.id}/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta: sign }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(errorMessage(body));
        return;
      }
      const next = Number(body?.in_stock ?? book.in_stock);
      setRows((prev) =>
        prev.map((r) =>
          r.id === book.id && r.type === book.type ? { ...r, in_stock: next } : r
        )
      );
      // The red circle at the bottom listens to this and updates itself
      window.dispatchEvent(new Event("bp-stock-changed"));
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="adm-card dls-card">
      <div className="dls-head">
        <h2 className="adm-card-title dls-title">
          <AlertTriangle size={20} />
          Low Stock
          {lowCount > 0 && <span className="dls-count">{lowCount}</span>}
        </h2>


      </div>

      {error && <p className="dls-error">{error}</p>}

      {rows.length === 0 ? (
        <p className="dls-empty">
          <CheckCircle2 size={18} />
          No book is running low. Every book has more than {LOW} copies.
        </p>
      ) : (
        <ul className="dls-list">
          {rows.map((b) => (
            <li
              key={`${b.type ?? "books"}:${b.id}`}
              className={b.in_stock > LOW ? "dls-done" : ""}
            >
              <div className="dls-name">
                <strong>{b.title}</strong>
                {b.in_stock > LOW && <small>Back above {LOW} copies</small>}
              </div>

              <div className="dls-adj">
                <button
                  type="button"
                  className="dls-btn"
                  onClick={() => change(b, -1)}
                  disabled={busyId === b.id || b.in_stock <= 0}
                  aria-label={`Remove 1 from ${b.title}`}
                >
                  <Minus size={14} />
                </button>
                <span className={`dls-qty ${level(b.in_stock)}`}>
                  {b.in_stock}
                </span>
                <button
                  type="button"
                  className="dls-btn"
                  onClick={() => change(b, 1)}
                  disabled={busyId === b.id}
                  aria-label={`Add 1 to ${b.title}`}
                >
                  <Plus size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}