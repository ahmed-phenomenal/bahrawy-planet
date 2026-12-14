"use client";

import { useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "@/components/LangProvider/LangProvider";
import { num } from "@/lib/i18n";
import "./BookGallery.css";

export default function BookGallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const { lang } = useLang();
  const rtl = lang === "ar";
  const list = images.length ? images : ["/book.jpg"];
  const many = list.length > 1;
  const last = list.length - 1;

  const [rawIndex, setIndex] = useState(0);
  const index = Math.min(rawIndex, last);

  // While the finger is down, the strip follows it (dx is in pixels)
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; id: number; active: boolean } | null>(
    null
  );

  const go = (step: number) =>
    setIndex((i) => Math.min(last, Math.max(0, Math.min(i, last) + step)));

  // In Arabic the next image is on the left side
  const leftStep = rtl ? 1 : -1;
  const rightStep = -leftStep;
  const canLeft = index + leftStep >= 0 && index + leftStep <= last;
  const canRight = index + rightStep >= 0 && index + rightStep <= last;

  const label = (step: number) =>
    step > 0 ? (rtl ? "التالي" : "Next") : rtl ? "السابق" : "Previous";

  // Moving the finger to the left shows the next image (to the right in Arabic)
  const isForward = (moveX: number) => (rtl ? moveX > 0 : moveX < 0);

  const reset = () => {
    drag.current = null;
    setDx(0);
    setDragging(false);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!many) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Pressing an arrow button is a click, not the start of a swipe
    if ((e.target as HTMLElement).closest("button")) return;
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId, active: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;

    const moveX = e.clientX - d.x;
    const moveY = e.clientY - d.y;

    if (!d.active) {
      // Wait until it is clearly a sideways move (up and down still scrolls the page)
      if (Math.abs(moveX) < 8 || Math.abs(moveX) < Math.abs(moveY)) return;
      d.active = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      setDragging(true);
    }

    // At the first or the last image the strip resists
    const blocked = isForward(moveX) ? index >= last : index <= 0;
    setDx(blocked ? moveX / 3 : moveX);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;

    if (d.active) {
      const moveX = e.clientX - d.x;
      const width = box.current?.offsetWidth ?? 300;
      const limit = Math.max(40, width * 0.18);
      if (Math.abs(moveX) >= limit) go(isForward(moveX) ? 1 : -1);
    }
    reset();
  };

  // In Arabic the strip starts from the right, so it moves the other way
  const sign = rtl ? 1 : -1;
  const shift = `calc(${sign * index * 100}% + ${dx}px)`;

  return (
    <div
      ref={box}
      className="bgal"
      tabIndex={many ? 0 : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={reset}
      onKeyDown={(e) => {
        if (!many) return;
        if (e.key === "ArrowLeft") go(leftStep);
        if (e.key === "ArrowRight") go(rightStep);
      }}
    >
      <div
        className={`bgal-track ${rtl ? "bgal-rtl" : ""} ${
          dragging ? "bgal-dragging" : ""
        }`}
        style={{ transform: `translateX(${shift})` }}
      >
        {list.map((src, i) => (
          <div key={src} className="bgal-slide">
            <Image
              src={src}
              alt={i === index ? alt : ""}
              fill
              priority={i === 0}
              loading={i === 0 ? undefined : "eager"}
              draggable={false}
              unoptimized={src.startsWith("/files/")}
              sizes="(max-width: 900px) 100vw, 45vw"
              className="bgal-img"
            />
          </div>
        ))}
      </div>

      {many && (
        <>
          <span className="bgal-counter" aria-live="polite">
            {num(lang, index + 1)} {rtl ? "من" : "of"} {num(lang, list.length)}
          </span>

          {canLeft && (
            <button
              type="button"
              className="bgal-btn bgal-left"
              aria-label={label(leftStep)}
              onClick={() => go(leftStep)}
            >
              <ChevronLeft size={22} />
            </button>
          )}
          {canRight && (
            <button
              type="button"
              className="bgal-btn bgal-right"
              aria-label={label(rightStep)}
              onClick={() => go(rightStep)}
            >
              <ChevronRight size={22} />
            </button>
          )}
        </>
      )}
    </div>
  );
}