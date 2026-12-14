"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useLang } from "@/components/LangProvider/LangProvider";
import { formatMoneyL, translateCategory } from "@/lib/i18n";
import type { Book } from "@/data/books";
import "./Suggestions.css";

const SHOWN = 5; // cards on screen
const EVERY_MS = 6000; // one card changes every 6 seconds
const FADE_MS = 450;

export default function Suggestions({ books }: { books: Book[] }) {
  const { lang } = useLang();
  const [shown, setShown] = useState<Book[]>(() => books.slice(0, SHOWN));
  const [leaving, setLeaving] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const shownRef = useRef<Book[]>(shown);
  const step = useRef(0); // which card changes next
  const next = useRef(SHOWN); // next book to bring in

  useEffect(() => {
    if (books.length <= SHOWN || paused) return;

    let fade: ReturnType<typeof setTimeout> | undefined;

    const timer = setInterval(() => {
      const slot = step.current % SHOWN;
      setLeaving(slot);

      fade = setTimeout(() => {
        const current = shownRef.current;
        let candidate = books[next.current % books.length];
        for (
          let guard = 0;
          guard < books.length && current.some((b) => b.id === candidate.id);
          guard++
        ) {
          next.current++;
          candidate = books[next.current % books.length];
        }
        next.current++;

        const copy = [...current];
        copy[slot] = candidate;
        shownRef.current = copy;
        setShown(copy);
        setLeaving(null);
        step.current++;
      }, FADE_MS);
    }, EVERY_MS);

    return () => {
      clearInterval(timer);
      if (fade) clearTimeout(fade);
      setLeaving(null);
    };
  }, [books, paused]);

  if (shown.length === 0) return null;

  return (
    <section
      className="sug"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="sug-inner">
        <h2 className="sug-title">
          {lang === "ar" ? "اقتراحات ليك" : "You may also like"}
        </h2>

        <div className="sug-grid">
          {shown.map((b, i) => (
            <Link
              key={b.id}
              href={`/books/${b.id}`}
              className={`sug-card ${leaving === i ? "leaving" : ""}`}
            >
              <div className="sug-image">
                <Image
                  src={b.coverUrl ?? "/book.jpg"}
                  alt={b.title}
                  fill
                  unoptimized={Boolean(b.coverUrl)}
                  sizes="(max-width: 900px) 46vw, 20vw"
                />
              </div>
              <div className="sug-body">
                <span className="sug-cat">
                  {translateCategory(lang, b.category)}
                </span>
                <h3 className="sug-name" dir="auto">
                  {b.title}
                </h3>
                <span className="sug-price">{formatMoneyL(lang, b.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}