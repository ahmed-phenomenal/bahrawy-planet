"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import "./LowStockAlert.css";

type Row = { key: string; title: string; left: number };

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function LowStockAlert() {
  const [rows, setRows] = useState<Row[]>([]);
  // Closing the alert only lasts until the page is refreshed or opened again
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/backend/admin/low-stock", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const list: Row[] = (Array.isArray(data) ? data : [])
        .map((b: any) => ({
          key: `${b.type ?? "books"}:${b.id}`,
          title: String(b.title ?? ""),
          left: Number(b.in_stock ?? 0),
        }))
        .sort((a: Row, b: Row) => a.left - b.left);

      // An item that is back above 3 is forgotten, so it can alert again later
      setDismissed((prev) => prev.filter((k) => list.some((r) => r.key === k)));
      setRows(list);
    } catch {
      /* the server is not reachable right now, try again next minute */
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener("bp-stock-changed", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("bp-stock-changed", load);
    };
  }, [load]);

  const shown = rows.filter((r) => !dismissed.includes(r.key));
  if (shown.length === 0) return null;

  const hide = () => {
    setDismissed((prev) => Array.from(new Set([...prev, ...shown.map((r) => r.key)])));
    setOpen(false);
  };

  const label =
    shown.length === 1 ? "1 item is running low" : `${shown.length} items are running low`;

  return (
    <div className="lsa-root">
      {open && (
        <div className="lsa-panel" role="dialog" aria-label="Low stock">
          <div className="lsa-head">
            <strong>{label}</strong>
            <button
              type="button"
              className="lsa-close"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
          <ul className="lsa-list">
            {shown.map((r) => (
              <li key={r.key}>
                <span>{r.title}</span>
                <b>{r.left <= 0 ? "Out of stock" : `${r.left} left`}</b>
              </li>
            ))}
          </ul>
          <button type="button" className="lsa-hide" onClick={hide}>
            Hide for now
          </button>
        </div>
      )}

      <div className="lsa-wrap">
        <button
          type="button"
          className="lsa-circle"
          onClick={() => setOpen((o) => !o)}
          aria-label={label}
        >
          <AlertTriangle size={20} />
          <span>{shown.length}</span>
        </button>
        <button
          type="button"
          className="lsa-x"
          onClick={hide}
          aria-label="Hide the low stock alert"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
}