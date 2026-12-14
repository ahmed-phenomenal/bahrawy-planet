"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";
import { useLang } from "@/components/LangProvider/LangProvider";
import "@/components/admin/AdminLogin/AdminLogin.css"; // reuse the same card and input styles
import "./AuthForm.css";

type GoogleId = {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(element: HTMLElement, options: Record<string, string | number>): void;
};

type FacebookSdk = {
  init(options: {
    appId: string;
    version: string;
    cookie?: boolean;
    xfbml?: boolean;
  }): void;
  login(
    callback: (response: { authResponse?: { accessToken: string } | null }) => void,
    options: { scope: string }
  ): void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
    FB?: FacebookSdk;
  }
}

const GOOGLE_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const FACEBOOK_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID ?? "";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{8,15}$/;

type Mode = "login" | "signup" | "complete";

// Arabic digits become normal digits, spaces and dashes are removed
function cleanPhone(value: string) {
  return value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\s\-()]/g, "");
}

async function send(url: string, body: unknown, method = "POST") {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    return { ok: res.ok, data };
  } catch {
    return { ok: false, data: { code: "offline" } };
  }
}

function Field({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <label className="login-field">
      <span>{label}</span>
      <div className="login-input-wrap">
        {icon}
        {children}
      </div>
    </label>
  );
}

export default function AuthForm({
  mode,
  next = "/",
}: {
  mode: Mode;
  next?: string;
}) {
  const { t, lang } = useLang();
  const isSignup = mode === "signup";
  const isComplete = mode === "complete";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const googleRef = useRef<HTMLDivElement>(null);

  const errors = t.auth.errors;
  const showError = (code?: string) =>
    setError(errors[code ?? "generic"] ?? errors.generic);

  const goNext = (needsPhone: boolean) => {
    // Full page load so the new cookie is read from scratch
    window.location.assign(
      needsPhone ? `/complete-profile?next=${encodeURIComponent(next)}` : next
    );
  };

  const social = async (provider: "google" | "facebook", body: Record<string, string>) => {
    setError("");
    setLoading(true);
    const { ok, data } = await send(`/api/customer/auth/${provider}`, body);
    if (ok) return goNext(Boolean(data?.needsPhone));
    showError(data?.code);
    setLoading(false);
  };

  // The Google / Facebook callbacks are created once, so they call the latest version
  const socialRef = useRef(social);
  useEffect(() => {
    socialRef.current = social;
  });

  const initGoogle = () => {
    const api = window.google?.accounts.id;
    const box = googleRef.current;
    if (!api || !box) return;

    api.initialize({
      client_id: GOOGLE_ID,
      callback: (response) =>
        void socialRef.current("google", { credential: response.credential }),
    });
    api.renderButton(box, {
      theme: "outline",
      size: "large",
      shape: "pill",
      width: Math.round(Math.min(340, box.clientWidth || 300)),
      text: isSignup ? "signup_with" : "signin_with",
      locale: lang,
    });
  };

  const initFacebook = () => {
    window.FB?.init({ appId: FACEBOOK_ID, version: "v21.0", cookie: false, xfbml: false });
  };

  const facebookLogin = () => {
    if (!window.FB) return setError(errors.generic);
    window.FB.login(
      (response) => {
        const token = response.authResponse?.accessToken;
        if (token) void socialRef.current("facebook", { access_token: token });
        else setError(errors.facebookCancelled);
      },
      { scope: "public_profile,email" }
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setError("");

    const mail = email.trim();
    const tel = cleanPhone(phone);

    if (mode === "login") {
      if (!mail || !password) return setError(errors.required);
    } else if (mode === "signup") {
      if (name.trim().length < 2) return setError(errors.name);
      if (!EMAIL_RE.test(mail)) return setError(errors.email);
      if (!PHONE_RE.test(tel)) return setError(errors.phone);
      if (password.length < 8) return setError(errors.passwordShort);
      if (password !== confirm) return setError(errors.passwordMatch);
    } else if (!PHONE_RE.test(tel)) {
      return setError(errors.phone);
    }

    setLoading(true);

    if (mode === "login") {
      const { ok, data } = await send("/api/customer/auth/login", { email: mail, password });
      if (ok) return goNext(false);
      showError(data?.code);
    } else if (mode === "signup") {
      const { ok, data } = await send("/api/customer/auth/register", {
        name: name.trim(),
        email: mail,
        phone: tel,
        password,
        password_confirmation: confirm,
      });
      if (ok) return goNext(false);
      showError(data?.code);
    } else {
      const { ok, data } = await send("/api/customer/profile", { phone: tel }, "PUT");
      if (ok) return window.location.assign(next);
      showError(data?.code);
    }

    setLoading(false);
  };

  const title = isComplete ? t.auth.completeTitle : isSignup ? t.auth.signupTitle : t.auth.loginTitle;
  const sub = isComplete ? t.auth.completeSub : isSignup ? t.auth.signupSub : t.auth.loginSub;
  const nextQuery = `?next=${encodeURIComponent(next)}`;
  // The buttons are always shown. Without a key they are disabled with a "soon" badge
  const hasSocial = !isComplete;
  const googleLabel = lang === "ar" ? "المتابعة بحساب Google" : "Continue with Google";
  const soonLabel = lang === "ar" ? "قريباً" : "Soon";

  const passwordToggle = (
    <button
      type="button"
      className="login-eye"
      onClick={() => setShowPassword((s) => !s)}
      aria-label={t.auth.showHide}
    >
      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  return (
    <div className="auth-page">
      {GOOGLE_ID && !isComplete && (
        <Script
          id="google-gsi"
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={initGoogle}
        />
      )}
      {FACEBOOK_ID && !isComplete && (
        <Script
          id="facebook-sdk"
          src="https://connect.facebook.net/en_US/sdk.js"
          strategy="afterInteractive"
          onReady={initFacebook}
        />
      )}

      <div className="login-card auth-card">
        <div className="login-logo">
          <Image src="/logo.png" alt={t.nav.logoAlt} width={64} height={64} priority />
        </div>
        <h1 className="login-title">{title}</h1>
        <p className="login-sub">{sub}</p>

        {hasSocial && (
          <>
            <div className="auth-social">
              {GOOGLE_ID ? (
                <div ref={googleRef} className="auth-google" />
              ) : (
                <button type="button" className="auth-fb" disabled>
                  <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                    <path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.28-3.14.76-4.59l-7.98-6.19A23.99 23.99 0 0 0 0 24c0 3.77.9 7.35 2.56 10.78l7.97-6.19z" />
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                  </svg>
                  {googleLabel}
                  <small style={{ opacity: 0.7, marginInlineStart: 8 }}>{soonLabel}</small>
                </button>
              )}
              {(
                <button
                  type="button"
                  className="auth-fb"
                  onClick={facebookLogin}
                  disabled={loading || !FACEBOOK_ID}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.3-1.6 1.7-1.6H17V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22h3.2z" />
                  </svg>
                  {t.auth.facebook}
                  {!FACEBOOK_ID && (
                    <small style={{ opacity: 0.7, marginInlineStart: 8 }}>{soonLabel}</small>
                  )}
                </button>
              )}
            </div>
            <div className="auth-divider">
              <span>{t.auth.or}</span>
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="login-form" noValidate>
          {isSignup && (
            <Field label={t.auth.name} icon={<User size={18} />}>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.auth.namePh}
                autoComplete="name"
                dir="auto"
              />
            </Field>
          )}

          {!isComplete && (
            <Field label={t.auth.email} icon={<Mail size={18} />}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.auth.emailPh}
                autoComplete="email"
                inputMode="email"
                autoCapitalize="none"
                spellCheck={false}
                dir="ltr"
              />
            </Field>
          )}

          {(isSignup || isComplete) && (
            <Field label={t.auth.phone} icon={<Phone size={18} />}>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t.auth.phonePh}
                autoComplete="tel"
                inputMode="tel"
                dir="ltr"
              />
            </Field>
          )}

          {!isComplete && (
            <Field label={t.auth.password} icon={<Lock size={18} />}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignup ? t.auth.passwordPh : "••••••••"}
                autoComplete={isSignup ? "new-password" : "current-password"}
                dir="ltr"
              />
              {passwordToggle}
            </Field>
          )}

          {isSignup && (
            <Field label={t.auth.confirm} icon={<Lock size={18} />}>
              <input
                type={showPassword ? "text" : "password"}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder={t.auth.confirmPh}
                autoComplete="new-password"
                dir="ltr"
              />
            </Field>
          )}

          {error && (
            <p className="login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="login-button" disabled={loading}>
            {mode === "login"
              ? loading ? t.auth.loggingIn : t.auth.login
              : mode === "signup"
                ? loading ? t.auth.signingUp : t.auth.signup
                : loading ? t.auth.saving : t.auth.save}
          </button>
        </form>

        {mode === "login" && (
          <p className="auth-switch">
            {t.auth.noAccount} <Link href={`/signup${nextQuery}`}>{t.auth.goSignup}</Link>
          </p>
        )}
        {isSignup && (
          <p className="auth-switch">
            {t.auth.haveAccount} <Link href={`/login${nextQuery}`}>{t.auth.goLogin}</Link>
          </p>
        )}
        {isComplete && (
          <p className="auth-switch">
            <Link href={next}>{t.auth.skip}</Link>
          </p>
        )}
      </div>
    </div>
  );
}