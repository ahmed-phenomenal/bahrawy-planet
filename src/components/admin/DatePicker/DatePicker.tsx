"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import "./DatePicker.css";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];
// The week starts on Saturday, like the rest of the store
const HEADS = ["Sa", "Su", "Mo", "Tu", "We", "Th", "Fr"];

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

function parts(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return { y, m: m - 1, d };
}

function pretty(value: string) {
  const { y, m, d } = parts(value);
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m, d)).getUTCDay()];
  return `${weekday.slice(0, 3)}, ${pad(d)} ${MONTHS[m].slice(0, 3)} ${y}`;
}

export default function DatePicker({
  value,
  today,
  onChange,
}: {
  value: string; // YYYY-MM-DD
  today: string; // YYYY-MM-DD (the store's today)
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const start = parts(value || today);
  const [view, setView] = useState({ y: start.y, m: start.m });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const toggle = () => {
    if (!open) {
      const p = parts(value || today);
      setView({ y: p.y, m: p.m });
    }
    setOpen((o) => !o);
  };

  const go = (delta: number) =>
    setView((v) => {
      const t = v.y * 12 + v.m + delta;
      return { y: Math.floor(t / 12), m: t % 12 };
    });

  const pick = (d: number) => {
    onChange(ymd(view.y, view.m, d));
    setOpen(false);
  };

  const goToday = () => {
    onChange(today);
    setOpen(false);
  };

  // Empty cells before the 1st (Saturday = 0), then the days of the month
  const lead = (new Date(Date.UTC(view.y, view.m, 1)).getUTCDay() + 1) % 7;
  const count = new Date(Date.UTC(view.y, view.m + 1, 0)).getUTCDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: count }, (_, i) => i + 1),
  ];

  return (
    <div className="adp-root" ref={ref}>
      <button
        type="button"
        className="adp-trigger"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <CalendarDays size={16} />
        <span>{value ? pretty(value) : "Pick a date"}</span>
      </button>

      {open && (
        <div className="adp-pop" role="dialog" aria-label="Choose a date">
          <div className="adp-head">
            <button
              type="button"
              className="adp-nav"
              onClick={() => go(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={18} />
            </button>
            <strong>
              {MONTHS[view.m]} {view.y}
            </strong>
            <button
              type="button"
              className="adp-nav"
              onClick={() => go(1)}
              aria-label="Next month"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="adp-grid adp-heads">
            {HEADS.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>

          <div className="adp-grid">
            {cells.map((d, i) => {
              if (d === null) return <span key={`e${i}`} />;
              const key = ymd(view.y, view.m, d);
              const cls = [
                "adp-day",
                key === value ? "selected" : "",
                key === today ? "today" : "",
              ].join(" ");
              return (
                <button
                  key={key}
                  type="button"
                  className={cls}
                  onClick={() => pick(d)}
                >
                  {d}
                </button>
              );
            })}
          </div>

          <button type="button" className="adp-today" onClick={goToday}>
            Today
          </button>
        </div>
      )}
    </div>
  );
}