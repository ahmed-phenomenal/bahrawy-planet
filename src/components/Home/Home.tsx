import Image from "next/image";
import Link from "next/link";
import {
  BadgePercent,
  BookOpen,
  Gamepad2,
  Gem,
  Gift,
  Truck,
} from "lucide-react";
import Reveal from "@/components/Reveal/Reveal";
import { getDict } from "@/lib/i18n";
import { getLang } from "@/lib/langServer";
import "./Home.css";

const icons = [BookOpen, Truck, BadgePercent];

// Same order as t.home.planets. ts = top-start, te = top-end, bs = bottom-start, be = bottom-end
// All class names start with "hg-" so they never clash with the space background.
const planets = [
  { key: "books", pos: "ts", Icon: BookOpen, href: "/" },
  { key: "gifts", pos: "te", Icon: Gift, href: "/?type=gifts" },
  { key: "toys", pos: "bs", Icon: Gamepad2, href: "/?type=toys" },
  { key: "accessories", pos: "be", Icon: Gem, href: "/?type=accessories" },
] as const;

export default async function Home() {
  const lang = await getLang();
  const t = getDict(lang);

  return (
    <>
      {/* ---------- Hero: our planet and the 4 planets around it ---------- */}
      <section id="home" className="hero">
        <div className="hero-image">
          <Image
            src="/hero.jpg"
            alt={t.home.heroAlt}
            fill
            priority
            sizes="100vw"
          />
        </div>

        <div className="hero-inner">
          <div className="hg">
            <svg className="hg-arrows" viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <marker
                  id="hg-arrow-head"
                  viewBox="0 0 10 10"
                  refX="7"
                  refY="5"
                  markerWidth="4"
                  markerHeight="4"
                  orient="auto"
                >
                  <path d="M0 0 L10 5 L0 10 z" fill="#7dd3fc" />
                </marker>
              </defs>
              <line x1="32" y1="32" x2="21" y2="21" markerEnd="url(#hg-arrow-head)" />
              <line x1="68" y1="32" x2="79" y2="21" markerEnd="url(#hg-arrow-head)" />
              <line x1="32" y1="68" x2="21" y2="79" markerEnd="url(#hg-arrow-head)" />
              <line x1="68" y1="68" x2="79" y2="79" markerEnd="url(#hg-arrow-head)" />
            </svg>

            <div className="hg-ring" aria-hidden="true">
              <span className="hg-moon" />
            </div>

            <div className="hg-core">
              <span className="hg-welcome">{t.home.welcome}</span>
              <h1 className="hg-name">{t.brand.full}</h1>
            </div>

            {planets.map((p, i) => {
              const Icon = p.Icon;
              return (
                <Link
                  key={p.key}
                  href={p.href}
                  className={`hg-planet hg-${p.pos} hg-${p.key}`}
                >
                  <span className="hg-ball">
                    <Icon aria-hidden="true" />
                  </span>
                  <span className="hg-label">{t.home.planets[i]}</span>
                </Link>
              );
            })}
          </div>

          <p className="hg-tagline">{t.home.planetsTagline}</p>
        </div>
      </section>

      {/* ---------- Why Choose Us ---------- */}
      <section id="features" className="features">
        <div className="section-inner">
          <Reveal direction="up">
            <h2 className="section-title">
              {t.home.whyA}{" "}
              <span className="hero-highlight">{t.home.whyB}</span>
            </h2>
          </Reveal>

          <div className="features-grid">
            {t.home.features.map((f, i) => {
              const Icon = icons[i];
              const direction = i === 0 ? "left" : i === 1 ? "up" : "right";
              return (
                <Reveal key={f.title} direction={direction} delay={i * 120}>
                  <div className="feature-card">
                    <div className="feature-icon">
                      <Icon size={28} />
                    </div>
                    <h3>{f.title}</h3>
                    <p>{f.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}