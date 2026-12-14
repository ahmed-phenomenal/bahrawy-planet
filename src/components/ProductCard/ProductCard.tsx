"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLang } from "@/components/LangProvider/LangProvider";
import { formatMoneyL } from "@/lib/i18n";
import type { Product } from "@/lib/productTypes";
import "@/components/Card/Card.css"; // same look as the book card

export default function ProductCard({ product }: { product: Product }) {
  const { lang, t } = useLang();
  const cover = product.images[0];

  return (
    <Link href={`/products/${product.id}`} className="card">
      <div className="card-image">
        <Image
          src={cover ?? "/book.jpg"}
          alt={product.title}
          fill
          unoptimized={Boolean(cover)}
          sizes="(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 25vw"
        />
        <span className="card-category">{t.shop.types[product.type]}</span>
      </div>

      <div className="card-body">
        <div className="card-top">
          <div className="card-info">
            <h3 className="card-title" dir="auto">
              {product.title}
            </h3>
          </div>
          {product.price > 0 && (
            <span className="card-price">{formatMoneyL(lang, product.price)}</span>
          )}
        </div>

        <p className="card-description" dir="auto">
          {product.description}
        </p>

        <div className="card-footer">
          <span />
          <span className="card-more">
            {t.card.view} <ArrowRight size={16} />
          </span>
        </div>
      </div>
    </Link>
  );
}