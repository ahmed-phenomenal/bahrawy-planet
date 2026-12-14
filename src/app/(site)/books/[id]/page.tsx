import { notFound } from "next/navigation";
import BookDetail from "@/components/BookDetail/BookDetail";
import Suggestions from "@/components/Suggestions/Suggestions";
import ViewCounter from "@/components/ViewCounter/ViewCounter";
import { getBook, getBooks } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function BookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const [book, all] = await Promise.all([getBook(id), getBooks()]);
  if (!book) notFound();

  // Same category first, then the rest
  const others = all.filter((b) => b.id !== book.id);
  const pool = [
    ...others.filter((b) => b.category === book.category),
    ...others.filter((b) => b.category !== book.category),
  ].slice(0, 15);

  return (
    <>
      <ViewCounter bookId={book.id} />
      <BookDetail book={book} />
      <Suggestions key={book.id} books={pool} />
    </>
  );
}