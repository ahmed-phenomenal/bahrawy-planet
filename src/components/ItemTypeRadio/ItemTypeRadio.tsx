"use client";

import { PRODUCT_TYPES, type ProductType } from "@/lib/categories";
import "./ItemTypeRadio.css";

export const ITEM_TYPE_LABELS: Record<ProductType, string> = {
  books: "Books",
  gifts: "Bags & Gifts",
  toys: "Toys",
  accessories: "Accessories",
};

export default function ItemTypeRadio({
  value,
  onChange,
  disabled,
}: {
  value: ProductType;
  onChange: (next: ProductType) => void;
  disabled?: boolean;
}) {
  return (
    <div className="tsr-group" role="radiogroup" aria-label="Item type">
      {PRODUCT_TYPES.map((t) => (
        <button
          key={t}
          type="button"
          role="radio"
          aria-checked={value === t}
          className={`tsr-opt ${value === t ? "active" : ""}`}
          onClick={() => onChange(t)}
          disabled={disabled}
        >
          {ITEM_TYPE_LABELS[t]}
        </button>
      ))}
    </div>
  );
}