"use client";

import { useEffect } from "react";

const KEY = "bp-viewed-products";

export default function ProductViewCounter({ id }: { id: number }) {
  useEffect(() => {
    try {
      const seen: number[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (seen.includes(id)) return;
      localStorage.setItem(KEY, JSON.stringify([...seen, id]));
    } catch {
      return;
    }
    fetch(`/api/products/${id}/view`, { method: "POST" }).catch(() => {});
  }, [id]);

  return null;
}