import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, Phone } from "lucide-react";
import Reveal from "@/components/Reveal/Reveal";
import FeedbackForm from "@/components/FeedbackForm/FeedbackForm";
import { getStoreHours } from "@/lib/catalog";
import { formatClockL, getDict, num } from "@/lib/i18n";
import { getLang } from "@/lib/langServer";
import "./Footer.css";

// TODO: replace these placeholders with the real contact details
const PHONE = "+20 100 000 0000";
const EMAIL = "hello@bahrawyplanet.com";
const FACEBOOK_URL = "https://facebook.com";
const INSTAGRAM_URL = "https://instagram.com";

/* Simple inline social icons (no extra package needed) */
const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

const socials = [
  {
    name: "Facebook",
    href: FACEBOOK_URL,
    icon: (
      <svg {...iconProps}>
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: INSTAGRAM_URL,
    icon: (
      <svg {...iconProps}>
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    ),
  },
];

export default async function Footer() {
  const lang = await getLang();
  const t = getDict(lang);
  const hours = await getStoreHours();
  const year = num(lang, new Date().getFullYear(), { useGrouping: false });

  return (
    <footer id="footer" className="footer">
      <div className="footer-inner">
        <div className="footer-grid">
          <Reveal direction="left">
            <div className="footer-brand">
              <Link href="/" className="footer-logo">
                <Image
                  src="/logo.png"
                  alt={t.nav.logoAlt}
                  width={56}
                  height={56}
                />
                <span>{t.brand.full}</span>
              </Link>
              <p className="footer-about">{t.footer.about}</p>

              <div className="footer-socials">
                {socials.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="footer-social"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal direction="up" delay={100}>
            <div className="footer-contact-box">
              <h4 className="footer-heading">{t.footer.contact}</h4>
              <ul className="footer-list">
                <li className="footer-contact">
                  <Phone size={18} />
                  <a href={`tel:${PHONE.replace(/\s+/g, "")}`} dir="ltr">
                    {PHONE}
                  </a>
                </li>
                <li className="footer-contact">
                  <Mail size={18} />
                  <a href={`mailto:${EMAIL}`} dir="ltr">
                    {EMAIL}
                  </a>
                </li>
              </ul>
            </div>
          </Reveal>

          {hours.length > 0 && (
            <Reveal direction="right" delay={200}>
              <div className="footer-hours-box">
                <h4 className="footer-heading">
                  <Clock size={18} /> {t.footer.hours}
                </h4>
                <ul className="footer-hours">
                  {hours.map((h) => (
                    <li key={h.weekday} className="footer-hours-row">
                      <span>{t.weekdays[h.weekday] ?? `Day ${h.weekday}`}</span>
                      {h.is_closed ? (
                        <span className="footer-closed">{t.footer.closed}</span>
                      ) : (
                        <span>
                          {formatClockL(lang, h.opens_at)} -{" "}
                          {formatClockL(lang, h.closes_at)}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
        </div>

        <Reveal direction="up">
          <FeedbackForm />
        </Reveal>

        <div className="footer-bottom">
          <p>
            © {year} {t.brand.full}. {t.footer.rights}
          </p>
        </div>
      </div>
    </footer>
  );
}