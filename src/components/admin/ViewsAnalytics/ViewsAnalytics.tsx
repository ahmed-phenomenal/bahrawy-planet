"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye } from "lucide-react";
import ItemTypeRadio, {
  ITEM_TYPE_LABELS,
} from "@/components/ItemTypeRadio/ItemTypeRadio";
import { categoryAr, type ProductType } from "@/lib/categories";
import "@/components/admin/admin-common.css";
import "./ViewsAnalytics.css";

type Row = { name: string; views: number };
type Result = { total: number; items: Row[] };

export default function ViewsAnalytics() {
  const [type, setType] = useState<ProductType>("books");
  const [data, setData] = useState<Result | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const request = useRef(0);

  const load = useCallback(async (t: ProductType) => {
    const id = ++request.current;
    setLoading(true);
    try {
      const res = await fetch(`/api/backend/admin/analytics/views?type=${t}`, {
        cache: "no-store",
      });
      const body = await res.json().catch(() => null);
      if (id !== request.current) return;
      if (!res.ok || !body) {
        setError(body?.message ?? "Something went wrong.");
        return;
      }
      setError("");
      setData({ total: Number(body.total ?? 0), items: body.items ?? [] });
    } catch {
      if (id === request.current) setError("Could not reach the server.");
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(type);
    const timer = setInterval(() => load(type), 60000);
    return () => clearInterval(timer);
  }, [type, load]);

  const changeType = (next: ProductType) => {
    setData(null);
    setType(next);
  };

  const items = data?.items ?? [];
  const max = Math.max(1, ...items.map((i) => i.views));
  const isBooks = type === "books";

  return (
    <div className="adm-card vwa-card">
      <h2 className="adm-card-title">
        {isBooks ? "Category Views" : `${ITEM_TYPE_LABELS[type]} Views`}
      </h2>

      <ItemTypeRadio value={type} onChange={changeType} />

      <p className="vwa-total">
        <Eye size={16} />
        {isBooks
          ? "Views of every book, grouped by category: "
          : "Most viewed items: "}
        <strong>{(data?.total ?? 0).toLocaleString("en-US")}</strong>
      </p>

      {error && <p className="vwa-error">{error}</p>}

      {items.length === 0 ? (
        <p className="vwa-empty">
          {loading ? "Loading..." : "No views yet."}
        </p>
      ) : (
        <ul className={`vwa-list ${loading ? "loading" : ""}`}>
          {items.map((r) => (
            <li key={r.name}>
              <div className="vwa-line">
                <span className="vwa-name">
                  {isBooks ? categoryAr(r.name) : r.name}
                </span>
                <strong>{r.views.toLocaleString("en-US")}</strong>
              </div>
              <div className="vwa-track">
                <div
                  className="vwa-fill"
                  style={{ width: `${(r.views / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}