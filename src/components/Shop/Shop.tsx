"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Gamepad2,
  Gem,
  Gift,
  Search,

  X,
} from "lucide-react";
import Card from "@/components/Card/Card";
import ProductCard from "@/components/ProductCard/ProductCard";
import { toProduct, type Product } from "@/lib/productTypes";
import Reveal from "@/components/Reveal/Reveal";
import { useLang } from "@/components/LangProvider/LangProvider";
import { num, translateCategory } from "@/lib/i18n";
import { CATEGORY_NAMES, type ProductType } from "@/lib/categories";
import type { Book } from "@/data/books";
import "./Shop.css";

const ALL = "__all__";

const TYPE_ICONS = {
  books: BookOpen,
  gifts: Gift,
  toys: Gamepad2,
  accessories: Gem,
} as const;

// Two options on each side of the search bar
const TYPES_START: ProductType[] = ["books", "gifts"];
const TYPES_END: ProductType[] = ["toys", "accessories"];

// Lowercase, no Arabic diacritics or tatweel, and أ/إ/آ = ا, ة = ه, ى = ي
function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ")
    .trim();
}

export default function Shop({
  books,
  initialType,
}: {
  books: Book[];
  initialType: ProductType;
}) {
  const { lang, t } = useLang();
  const [type, setType] = useState<ProductType>(initialType);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<string>(ALL);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Bags & gifts, toys and accessories come from the backend, one type at a time
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    if (type === "books") return;
    const controller = new AbortController();
    setProducts([]);
    setLoadingProducts(true);

    fetch(`/api/products?type=${type}`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((list) =>
        setProducts(Array.isArray(list) ? list.map(toProduct) : [])
      )
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoadingProducts(false);
      });

    return () => controller.abort();
  }, [type]);

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const book of books) map[book.category] = (map[book.category] ?? 0) + 1;
    return map;
  }, [books]);

  const options = [
    { key: ALL, label: t.shop.all, count: books.length },
    ...CATEGORY_NAMES.map((name) => ({
      key: name as string,
      label: translateCategory(lang, name),
      count: counts[name] ?? 0,
    })),
  ];
  const current = options.find((o) => o.key === active) ?? options[0];

  // Close the mobile menu when clicking outside of it or pressing Escape
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const choose = (key: string) => {
    setActive(key);
    setMenuOpen(false);
  };

  const chooseType = (next: ProductType) => {
    setType(next);
    setActive(ALL);
    setQuery("");
    setMenuOpen(false);
    try {
      window.history.replaceState(null, "", next === "books" ? "/" : `/?type=${next}`);
    } catch {}
  };

  const q = normalize(query);

  const visibleProducts = products.filter(
    (p) => !q || normalize(p.title).includes(q)
  );

  const visible =
    type !== "books"
      ? []
      : books.filter((book) => {
          if (active !== ALL && book.category !== active) return false;
          if (!q) return true;
          const text = normalize(
            [
              book.title,
              book.author,
              book.category,
              translateCategory(lang, book.category),
            ].join(" ")
          );
          return text.includes(q);
        });

  const renderType = (key: ProductType) => {
    const Icon = TYPE_ICONS[key];
    return (
      <label key={key} className={`shop-type ${type === key ? "active" : ""}`}>
        <input
          type="radio"
          name="product-type"
          value={key}
          checked={type === key}
          onChange={() => chooseType(key)}
        />
        <Icon size={18} aria-hidden="true" />
        <span>{t.shop.types[key]}</span>
      </label>
    );
  };

  return (
    <section id="books" className="shop">
      <div className="shop-inner">
        <h1 className="shop-title">
          {type === "books" ? (
            <>
              {t.shop.titleA} <span>{t.shop.titleB}</span>
            </>
          ) : (
            <span>{t.shop.types[type]}</span>
          )}
        </h1>

        <div className="shop-top">
          <div
            className="shop-types shop-types-start"
            role="radiogroup"
            aria-label={t.shop.typesLabel}
          >
            {TYPES_START.map(renderType)}
          </div>

          <div className="shop-search" role="search">
            <Search size={22} className="shop-search-icon" aria-hidden="true" />
            <input
              type="text"
              inputMode="search"
              className="shop-search-input"
              placeholder={t.shop.searchPh}
              aria-label={t.shop.searchLabel}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
              autoComplete="off"
              dir="auto"
            />
            {query && (
              <button
                type="button"
                className="shop-search-clear"
                aria-label={t.shop.clear}
                onClick={() => setQuery("")}
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div
            className="shop-types shop-types-end"
            role="radiogroup"
            aria-label={t.shop.typesLabel}
          >
            {TYPES_END.map(renderType)}
          </div>
        </div>

        {type === "books" && (
          <div className="shop-filter">
            {/* Desktop: chips */}
            <div className="shop-chips" role="tablist" aria-label={t.shop.categories}>
              {options.map((o) => (
                <button
                  key={o.key}
                  type="button"
                  role="tab"
                  aria-selected={o.key === active}
                  className={`shop-chip ${o.key === active ? "active" : ""}`}
                  onClick={() => choose(o.key)}
                >
                  {o.label}
                  <span className="shop-chip-count">{num(lang, o.count)}</span>
                </button>
              ))}
            </div>

            {/* Tablet / mobile: one button with an arrow */}
            <div className="shop-dropdown" ref={dropdownRef}>
              <button
                type="button"
                className={`shop-dropdown-button ${menuOpen ? "open" : ""}`}
                aria-haspopup="listbox"
                aria-expanded={menuOpen}
                aria-label={t.shop.categories}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span className="shop-dropdown-label">
                  {current.label}
                  <span className="shop-chip-count">{num(lang, current.count)}</span>
                </span>
                <ChevronDown size={22} className="shop-dropdown-arrow" />
              </button>

              <ul
                className={`shop-dropdown-menu ${menuOpen ? "open" : ""}`}
                role="listbox"
              >
                {options.map((o) => (
                  <li key={o.key}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={o.key === active}
                      className={`shop-dropdown-item ${o.key === active ? "active" : ""}`}
                      onClick={() => choose(o.key)}
                    >
                      <span>{o.label}</span>
                      <span className="shop-dropdown-item-end">
                        <span className="shop-chip-count">{num(lang, o.count)}</span>
                        {o.key === active && <Check size={18} />}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {type !== "books" ? (
          visibleProducts.length === 0 ? (
            <p className="shop-empty">
              {loadingProducts
                ? "..."
                : q
                  ? t.shop.noResults
                  : lang === "ar"
                    ? "لسه مفيش منتجات هنا."
                    : "Nothing here yet."}
            </p>
          ) : (
            <div className="shop-grid" key={type}>
              {visibleProducts.map((p, i) => (
                <Reveal
                  key={p.id}
                  className="shop-item"
                  direction="up"
                  delay={(i % 4) * 80}
                >
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )
        ) : books.length === 0 ? (
          <p className="shop-empty">{t.books.empty}</p>
        ) : visible.length === 0 ? (
          <p className="shop-empty">{t.shop.noResults}</p>
        ) : (
          <div className="shop-grid" key={active}>
            {visible.map((book, i) => (
              <Reveal
                key={book.id}
                className="shop-item"
                direction="up"
                delay={(i % 4) * 80}
              >
                <Card book={book} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}