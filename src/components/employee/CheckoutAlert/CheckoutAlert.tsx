"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { formatClock } from "@/lib/week";
import "./CheckoutAlert.css";

// Red flashing circle: you checked in, your shift ended 30+ minutes ago, and you did not check out.
// The X only hides it until the page is refreshed (same idea as the low stock circle).
export default function CheckoutAlert() {
  const [forgot, setForgot] = useState(false);
  const [shiftEnd, setShiftEnd] = useState<string | null>(null);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/backend/my/today", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const late = Boolean(data?.forgot_checkout);
      setForgot(late);
      setShiftEnd(typeof data?.shift_end === "string" ? data.shift_end : null);
      if (!late) {
        setHidden(false);
        setOpen(false);
      }
    } catch {
      /* the server is not reachable right now, try again next minute */
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    window.addEventListener("bp-attendance-changed", load);
    return () => {
      clearInterval(timer);
      window.removeEventListener("bp-attendance-changed", load);
    };
  }, [load]);

  if (!forgot || hidden) return null;

  const text = shiftEnd
    ? `Your shift ended at ${formatClock(shiftEnd)} and you have not checked out. Please press Check Out now.`
    : "You have not checked out. Please press Check Out now.";

  return (
    <div className="cka-root">
      {open && (
        <div className="cka-panel" role="alert">
          <div className="cka-head">
            <strong>You forgot to check out</strong>
            <button
              type="button"
              className="cka-close"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              <X size={16} />
            </button>
          </div>
          <p>{text}</p>
        </div>
      )}

      <div className="cka-wrap">
        <button
          type="button"
          className="cka-circle"
          onClick={() => setOpen((o) => !o)}
          aria-label="You forgot to check out"
        >
          <AlertTriangle size={26} />
        </button>
        <button
          type="button"
          className="cka-x"
          onClick={() => {
            setHidden(true);
            setOpen(false);
          }}
          aria-label="Hide the alert"
        >
          <X size={12} />
        </button>
      </div>
    </div>
  );
}