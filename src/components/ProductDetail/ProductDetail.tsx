import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BookGallery from "@/components/BookGallery/BookGallery";
import Reveal from "@/components/Reveal/Reveal";
import { formatMoneyL, getDict } from "@/lib/i18n";
import { getLang } from "@/lib/langServer";
import type { Product } from "@/lib/productTypes";
import "@/components/BookDetail/BookDetail.css"; // same look as the book page

export default async function ProductDetail({ product }: { product: Product }) {
  const lang = await getLang();
  const t = getDict(lang);

  return (
    <section className="detail">
      <div className="detail-inner">
        <Link
          href={`/?type=${product.type}`}
          className="detail-back"
          aria-label={t.detail.back}
        >
          <ArrowLeft size={22} />
        </Link>

        <div className="detail-grid">
          <Reveal direction="left">
            <div className="detail-image">
              <BookGallery images={product.images} alt={product.title} />
            </div>
          </Reveal>

          <div className="detail-text">
            <Reveal direction="right">
              <span className="detail-category">{t.shop.types[product.type]}</span>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <h1 className="detail-title" dir="auto">
                {product.title}
              </h1>
            </Reveal>

            {product.price > 0 && (
              <Reveal direction="right" delay={200}>
                <div className="detail-meta">
                  <span className="detail-price">
                    {formatMoneyL(lang, product.price)}
                  </span>
                </div>
              </Reveal>
            )}

            <Reveal direction="right" delay={300}>
              <p className="detail-description" dir="auto">
                {product.description}
              </p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}