// The 14 fixed categories, exactly as they are stored in the database
export const CATEGORY_NAMES = [
  "Horror",
  "Human Resources",
  "Religious",
  "Psychology",
  "Novels",
  "Drama",
  "Cartoon",
  "Fantasy",
  "Historical Books",
  "Documentary Books",
  "Spanish",
  "German",
  "French",
  "English",
] as const;

export type CategoryName = (typeof CATEGORY_NAMES)[number];

// The admin panel shows every category in Arabic (the stored names stay English)
export const CATEGORY_AR: Record<string, string> = {
  Horror: "رعب",
  "Human Resources": "موارد بشرية",
  Religious: "دينية",
  Psychology: "علم نفس",
  Novels: "روايات",
  Drama: "دراما",
  Cartoon: "كرتون",
  Fantasy: "فانتازيا",
  "Historical Books": "كتب تاريخية",
  "Documentary Books": "كتب وثائقية",
  Spanish: "الإسبانية",
  German: "الألمانية",
  French: "الفرنسية",
  English: "الإنجليزية",
};

export const categoryAr = (name: string) => CATEGORY_AR[name] ?? name;

// What the visitor is shopping for (the radio buttons). Only books have products for now.
export const PRODUCT_TYPES = ["books", "gifts", "toys", "accessories"] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

export const isProductType = (value: unknown): value is ProductType =>
  typeof value === "string" && (PRODUCT_TYPES as readonly string[]).includes(value);