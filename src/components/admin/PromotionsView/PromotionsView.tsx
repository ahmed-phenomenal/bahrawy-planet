"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  BookPlus,
  ChevronDown,
  ImagePlus,
  Pencil,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import "./PromotionsView.css";

export type Category = { id: number; name: string; ar: string };
export type OldImage = { id: number; url: string };
export type BookItem = {
  id: number;
  type: string; // books, gifts, toys, accessories
  title: string;
  author: string;
  categoryId: number;
  price: number;
  stock: number;
  description: string;
  images: OldImage[];
};

// One picture in the form: an old one from the server (id) or a new one (file)
type Slot = { key: string; url: string; id?: number; file?: File };

const MAX_IMAGES = 10;
const MAX_MB = 2;

const TYPES = [
  { key: "books", label: "Books", one: "Book" },
  { key: "gifts", label: "Bags & Gifts", one: "Bag / Gift" },
  { key: "toys", label: "Toys", one: "Toy" },
  { key: "accessories", label: "Accessories", one: "Accessory" },
];

// Books live in /admin/books, the other three types in /admin/products
const endpointOf = (type: string) => (type === "books" ? "books" : "products");

type SortKey = "newest" | "oldest" | "title" | "priceLow" | "priceHigh";

const SORTERS: Record<SortKey, (a: BookItem, b: BookItem) => number> = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  title: (a, b) => a.title.localeCompare(b.title),
  priceLow: (a, b) => a.price - b.price,
  priceHigh: (a, b) => b.price - a.price,
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function errorMessage(data: any) {
  const first = data?.errors
    ? (Object.values(data.errors) as string[][])[0]?.[0]
    : null;
  return first ?? data?.message ?? data?.error ?? "Something went wrong.";
}

// English on the far left, Arabic on the far right
function CategorySelect({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = categories.find((c) => String(c.id) === value) ?? categories[0];

  return (
    <div className="promo-cat" ref={ref} dir="ltr">
      <button
        type="button"
        id="category_id"
        className="adm-input promo-cat-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="promo-cat-en">{current?.name ?? "-"}</span>
        <span className="promo-cat-ar" dir="rtl">
          {current?.ar}
        </span>
        <ChevronDown size={16} />
      </button>

      {open && (
        <ul className="promo-cat-list" role="listbox">
          {categories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                role="option"
                aria-selected={String(c.id) === value}
                className={`promo-cat-opt ${String(c.id) === value ? "on" : ""}`}
                onClick={() => {
                  onChange(String(c.id));
                  setOpen(false);
                }}
              >
                <span className="promo-cat-en">{c.name}</span>
                <span className="promo-cat-ar" dir="rtl">
                  {c.ar}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PromotionsView({
  categories,
  items,
}: {
  categories: Category[];
  items: BookItem[];
}) {
  const router = useRouter();

  const [type, setType] = useState("books");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [slots, setSlots] = useState<Slot[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [mainKey, setMainKey] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [q, setQ] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [sort, setSort] = useState<SortKey>("newest");

  const isBook = type === "books";
  const editing = editingId !== null;
  const meta = TYPES.find((t) => t.key === type) ?? TYPES[0];
  const mainSlot = slots.find((s) => s.key === mainKey) ?? slots[0];
  const newSlots = slots.filter((s) => s.file);
  const totalMb = newSlots.reduce((n, s) => n + (s.file?.size ?? 0), 0) / (1024 * 1024);

  const revokeNew = (list: Slot[]) =>
    list.forEach((s) => s.file && URL.revokeObjectURL(s.url));

  const resetForm = () => {
    revokeNew(slots);
    setValues({});
    setSlots([]);
    setRemoved([]);
    setMainKey("");
    setEditingId(null);
    setFormKey((k) => k + 1);
  };

  const chooseType = (next: string) => {
    if (next === type) return;
    resetForm();
    setType(next);
    setQ("");
    setFilterCat("all");
    setNotice("");
    setError("");
  };

  const startEdit = (item: BookItem) => {
    revokeNew(slots);
    const old: Slot[] = item.images.map((i) => ({
      key: `o${i.id}`,
      url: i.url,
      id: i.id,
    }));
    setEditingId(item.id);
    setType(item.type);
    setValues({
      title: item.title,
      author: item.author,
      category_id: String(item.categoryId),
      price: String(item.price),
      stock_quantity: String(item.stock),
      description: item.description,
    });
    setSlots(old);
    setRemoved([]);
    setMainKey(old[0]?.key ?? "");
    setNotice("");
    setError("");
    setFormKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const onPick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    e.target.value = ""; // so the same file can be picked again
    if (picked.length === 0) return;

    setError("");
    const room = MAX_IMAGES - slots.length;
    const accepted: Slot[] = [];
    let tooBig = 0;

    for (const file of picked) {
      if (file.size > MAX_MB * 1024 * 1024) {
        tooBig++;
        continue;
      }
      if (accepted.length < room) {
        const url = URL.createObjectURL(file);
        accepted.push({ key: url, url, file });
      }
    }

    if (tooBig > 0) {
      setError(`${tooBig} image(s) are bigger than ${MAX_MB} MB and were skipped.`);
    } else if (picked.length > room) {
      setError(`You can add at most ${MAX_IMAGES} images.`);
    }
    setSlots((prev) => [...prev, ...accepted]);
  };

  const removeSlot = (slot: Slot) => {
    if (slot.file) URL.revokeObjectURL(slot.url);
    else if (slot.id !== undefined) setRemoved((prev) => [...prev, slot.id as number]);

    const rest = slots.filter((s) => s.key !== slot.key);
    setSlots(rest);
    if (mainKey === slot.key) setMainKey(rest[0]?.key ?? "");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice("");
    setError("");

    // The picker starts on its first option, so use it when nothing was changed
    const categoryId = values.category_id || String(categories[0]?.id ?? "");
    if (isBook && !categoryId) {
      setError("Categories could not be loaded. Refresh the page and try again.");
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      if (isBook) {
        fd.append("category_id", categoryId);
        fd.append("author", (values.author ?? "").trim());
      } else if (!editing) {
        fd.append("type", type);
      }
      fd.append("title", (values.title ?? "").trim());
      fd.append("description", (values.description ?? "").trim());
      if (isBook || values.price) fd.append("price", values.price ?? "");
      if (values.stock_quantity) fd.append("stock_quantity", values.stock_quantity);

      newSlots.forEach((s) => fd.append("images[]", s.file as File));

      if (editing) {
        fd.append("_method", "PUT");
        removed.forEach((id) => fd.append("remove_images[]", String(id)));
      }

      if (mainSlot) {
        if (mainSlot.file) fd.append("main_index", String(newSlots.indexOf(mainSlot)));
        else if (mainSlot.id !== undefined) fd.append("main_image_id", String(mainSlot.id));
      }

      const base = `/api/backend/admin/${endpointOf(type)}`;
      const res = await fetch(editing ? `${base}/${editingId}` : base, {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setError(errorMessage(data));
        return;
      }

      const wasEditing = editing;
      resetForm();
      setNotice(wasEditing ? "Changes saved." : `${meta.one} added successfully.`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (item: BookItem) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    setNotice("");
    setError("");

    try {
      const res = await fetch(
        `/api/backend/admin/${endpointOf(item.type)}/${item.id}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(errorMessage(data));
        return;
      }
      if (editingId === item.id && type === item.type) resetForm();
      setNotice("Deleted.");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    }
  };

  const needle = q.trim().toLowerCase();
  // Out-of-stock items (0 copies) are hidden from this list. They still show in Stock.
  const ofType = items.filter((i) => i.type === type && i.stock > 0);
  const shown = ofType
    .filter(
      (i) =>
        (!isBook || filterCat === "all" || String(i.categoryId) === filterCat) &&
        (!needle ||
          i.title.toLowerCase().includes(needle) ||
          i.author.toLowerCase().includes(needle))
    )
    .sort(SORTERS[sort]);

  const catName = (id: number) => categories.find((c) => c.id === id)?.name ?? "";
  const editedItem = items.find((i) => i.id === editingId && i.type === type);

  return (
    <>
      <h1 className="adm-page-title">Add Book</h1>
      <p className="adm-page-sub">
        Add a new product to your store. Choose what you are adding first.
      </p>

      <div className="promo-tabs" role="radiogroup" aria-label="Product type">
        {TYPES.map((t) => (
          <label
            key={t.key}
            className={`promo-tab ${type === t.key ? "active" : ""} ${
              editing && type !== t.key ? "disabled" : ""
            }`}
          >
            <input
              type="radio"
              name="product_type"
              value={t.key}
              checked={type === t.key}
              disabled={editing}
              onChange={() => chooseType(t.key)}
            />
            {t.label}
          </label>
        ))}
      </div>

      <div className="promo-grid">
        <div className="adm-card">
          <h2 className="adm-card-title">
            {editing ? (
              <Pencil size={20} style={{ verticalAlign: "-4px" }} />
            ) : (
              <BookPlus size={20} style={{ verticalAlign: "-4px" }} />
            )}{" "}
            {editing ? `Edit ${meta.one}` : `New ${meta.one}`}
          </h2>

          {editing && (
            <div className="promo-editing">
              <span>
                Editing: <strong>{editedItem?.title ?? values.title}</strong>
              </span>
              <button type="button" className="adm-btn" onClick={resetForm}>
                Cancel
              </button>
            </div>
          )}

          <form key={formKey} onSubmit={onSubmit} className="promo-form">
            <div className="promo-full">
              <p className="promo-pics-label">
                Images ({slots.length}/{MAX_IMAGES})
              </p>
              <div className="promo-thumbs">
                {slots.map((s, i) => (
                  <div
                    key={s.key}
                    className={`promo-thumb ${mainSlot?.key === s.key ? "main" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.url} alt={`Image ${i + 1}`} />
                    {mainSlot?.key === s.key && (
                      <span className="promo-thumb-badge">Main</span>
                    )}
                    <button
                      type="button"
                      className="promo-thumb-btn promo-thumb-star"
                      onClick={() => setMainKey(s.key)}
                      aria-label="Make this the main image"
                      title="Make this the main image"
                    >
                      <Star size={14} />
                    </button>
                    <button
                      type="button"
                      className="promo-thumb-btn promo-thumb-x"
                      onClick={() => removeSlot(s)}
                      aria-label="Remove this image"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}

                {slots.length < MAX_IMAGES && (
                  <label className="promo-add">
                    <ImagePlus size={26} />
                    <span>Add images</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={onPick}
                      hidden
                    />
                  </label>
                )}
              </div>
              <p className="promo-pics-hint">
                The first image is the main one (the star changes it). Visitors
                can scroll through all of them on the product page. Up to{" "}
                {MAX_IMAGES} images, {MAX_MB} MB each.
                {totalMb > 4 &&
                  ` Total ${totalMb.toFixed(1)} MB: on the live site a very large upload can fail, so add fewer images at once.`}
              </p>
            </div>

            <div className={`adm-field ${isBook ? "" : "promo-full"}`}>
              <label className="adm-label" htmlFor="title">
                {isBook ? "Book title" : "Title"}
              </label>
              <input
                id="title"
                name="title"
                className="adm-input"
                value={values.title ?? ""}
                onChange={onChange}
                maxLength={255}
                required
              />
            </div>

            {isBook && (
              <div className="adm-field">
                <label className="adm-label" htmlFor="author">
                  Author
                </label>
                <input
                  id="author"
                  name="author"
                  className="adm-input"
                  value={values.author ?? ""}
                  onChange={onChange}
                  maxLength={120}
                  required
                />
              </div>
            )}

            {isBook && (
              <div className="adm-field">
                <label className="adm-label" htmlFor="category_id">
                  Category
                </label>
                <CategorySelect
                  categories={categories}
                  value={values.category_id ?? String(categories[0]?.id ?? "")}
                  onChange={(id) => setValues((prev) => ({ ...prev, category_id: id }))}
                />
              </div>
            )}

            <div className="adm-field">
              <label className="adm-label" htmlFor="price">
                {isBook ? "Price (EGP)" : "Price (EGP, optional)"}
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                className="adm-input"
                value={values.price ?? ""}
                onChange={onChange}
                required={isBook}
              />
            </div>

            <div className="adm-field">
              <label className="adm-label" htmlFor="stock_quantity">
                Copies in storage
              </label>
              <input
                id="stock_quantity"
                name="stock_quantity"
                type="number"
                min="0"
                step="1"
                className="adm-input"
                value={values.stock_quantity ?? ""}
                onChange={onChange}
              />
            </div>

            <div className="adm-field promo-full">
              <label className="adm-label" htmlFor="description">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                className="adm-input"
                value={values.description ?? ""}
                onChange={onChange}
                maxLength={2000}
                required
              />
            </div>

            <div className="promo-full promo-actions">
              <button type="submit" className="adm-btn adm-btn-accent" disabled={busy}>
                {busy ? "Saving..." : editing ? "Save Changes" : `Publish ${meta.one}`}
              </button>
              {editing && (
                <button type="button" className="adm-btn" onClick={resetForm}>
                  Cancel
                </button>
              )}
              {editing && editedItem && (
                <button
                  type="button"
                  className="adm-btn promo-danger"
                  onClick={() => remove(editedItem)}
                >
                  <Trash2 size={16} style={{ verticalAlign: "-3px" }} /> Delete
                </button>
              )}
              {notice && <span className="promo-notice">{notice}</span>}
              {error && (
                <span className="promo-notice" style={{ color: "#ef4444" }}>
                  {error}
                </span>
              )}
            </div>
          </form>
        </div>

        <div className="adm-card">
          <h2 className="adm-card-title">
            {meta.label} ({shown.length}
            {shown.length !== ofType.length ? ` of ${ofType.length}` : ""})
          </h2>

          <div className="promo-tools">
            <div className="promo-search">
              <Search size={16} />
              <input
                className="adm-input"
                placeholder={isBook ? "Search by title or author" : "Search by title"}
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div className="promo-tools-row">
              {isBook ? (
                <select
                  className="adm-input"
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">All categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name} - {c.ar}
                    </option>
                  ))}
                </select>
              ) : (
                <span />
              )}
              <select
                className="adm-input"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label="Sort"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="title">Title A-Z</option>
                <option value="priceLow">Price: low to high</option>
                <option value="priceHigh">Price: high to low</option>
              </select>
            </div>
          </div>

          {ofType.length === 0 ? (
            <p className="promo-empty">Nothing here yet.</p>
          ) : shown.length === 0 ? (
            <p className="promo-empty">Nothing matches your search.</p>
          ) : (
            <ul className="promo-list">
              {shown.map((item) => (
                <li key={item.id} className={editingId === item.id ? "promo-item-on" : ""}>
                  {item.images[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="promo-item-thumb" src={item.images[0].url} alt="" />
                  )}
                  <div className="promo-item-text">
                    <h3>{item.title}</h3>
                    <p>
                      {isBook && `${item.author} · ${catName(item.categoryId)} · `}
                      EGP {item.price} · {item.stock} in storage
                    </p>
                  </div>
                  <button
                    type="button"
                    className="promo-edit"
                    onClick={() => startEdit(item)}
                    aria-label={`Edit ${item.title}`}
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </button>
                  <button
                    type="button"
                    className="promo-delete"
                    onClick={() => remove(item)}
                    aria-label={`Delete ${item.title}`}
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}