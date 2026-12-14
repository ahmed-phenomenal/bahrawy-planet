import Shop from "@/components/Shop/Shop";
import Footer from "@/components/Footer/Footer";
import { getBooks } from "@/lib/catalog";
import { isProductType } from "@/lib/categories";

export const dynamic = "force-dynamic";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.type) ? params.type[0] : params.type;
  const type = isProductType(raw) ? raw : "books";
  const books = await getBooks();

  return (
    <>
      <Shop key={type} books={books} initialType={type} />
      <Footer />
    </>
  );
}