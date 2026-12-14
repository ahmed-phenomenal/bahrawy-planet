import { notFound } from "next/navigation";
import ProductDetail from "@/components/ProductDetail/ProductDetail";
import ProductViewCounter from "@/components/ProductViewCounter/ProductViewCounter";
import { getProduct } from "@/lib/productsServer";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const product = await getProduct(id);
  if (!product) notFound();

  return (
    <>
      <ProductViewCounter id={product.id} />
      <ProductDetail product={product} />
    </>
  );
}