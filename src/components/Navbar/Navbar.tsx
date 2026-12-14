"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShoppingCart, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle/ThemeToggle";
import { useLang } from "@/components/LangProvider/LangProvider";
import { PENDING_KEY, scrollToSection } from "@/lib/scroll";
import "./Navbar.css";
import "./NavbarAuth.css";

export type NavCustomer = { name: string; cartCount: number };

export default function Navbar({ customer }: { customer: NavCustomer | null }) {
  const { lang, t, setLang } = useLang();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();

  // After logging in the visitor returns to the page he was on
  const nextQuery =
    pathname && pathname !== "/" && pathname !== "/login" && pathname !== "/signup"
      ? `?next=${encodeURIComponent(pathname)}`
      : "";

  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/customer/auth/logout", { method: "POST" });
    } catch {}
    window.location.assign("/");
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // A SectionLink on another page asked to scroll to a section of "/"
  useEffect(() => {
    if (pathname !== "/") return;

    const timer = setTimeout(() => {
      let id: string | null = null;
      try {
        id = sessionStorage.getItem(PENDING_KEY);
        sessionStorage.removeItem(PENDING_KEY);
      } catch {}
      if (id) scrollToSection(id);
    }, 120);

    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          href="/"
          className="navbar-logo"
          onClick={() => {
            setOpen(false);
            if (pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <Image
            src="/logo.png"
            alt={t.nav.logoAlt}
            width={70}
            height={70}
            priority
          />
          <span className="navbar-name">
            {t.brand.first} <span>{t.brand.second}</span>
          </span>
        </Link>

        <div className="navbar-right">
          {customer && (
            <Link href="/cart" className="navbar-cart" aria-label={t.nav.cart}>
              <ShoppingCart size={20} />
              {customer.cartCount > 0 && (
                <span className="navbar-cart-count">{customer.cartCount}</span>
              )}
            </Link>
          )}

          <button
            type="button"
            className="lang-switch"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            aria-label={t.nav.langLabel}
            title={t.nav.langLabel}
          >
            {t.nav.langButton}
          </button>

          <ThemeToggle />

          <div
            className={`navbar-overlay ${open ? "open" : ""}`}
            onClick={() => setOpen(false)}
          />

          <nav className={`navbar-links ${open ? "open" : ""}`}>
            <button
              className="navbar-close"
              aria-label={t.nav.closeMenu}
              onClick={() => setOpen(false)}
            >
              <X size={28} />
            </button>

            <ul>
              <li>
                <Link
                  href="/about"
                  className={`navbar-link ${pathname === "/about" ? "active" : ""}`}
                  onClick={() => setOpen(false)}
                >
                  {t.nav.links.about}
                </Link>
              </li>

              {customer ? (
                <>
                  <li>
                    <span className="navbar-user" dir="auto">
                      {t.nav.hello} {customer.name}
                    </span>
                  </li>
                  <li>
                    <button
                      type="button"
                      className="navbar-link navbar-auth-btn"
                      onClick={logout}
                      disabled={loggingOut}
                    >
                      {t.nav.logout}
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      href={`/login${nextQuery}`}
                      className="navbar-link"
                      onClick={() => setOpen(false)}
                    >
                      {t.nav.login}
                    </Link>
                  </li>
                  <li>
                    <Link
                      href={`/signup${nextQuery}`}
                      className="navbar-cta"
                      onClick={() => setOpen(false)}
                    >
                      {t.nav.signup}
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </nav>

          <button
            className="navbar-toggle"
            aria-label={t.nav.openMenu}
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={28} />
          </button>
        </div>
      </div>
    </header>
  );
}