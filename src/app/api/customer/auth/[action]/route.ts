import { NextResponse } from "next/server";
import { API_URL } from "@/lib/auth";
import {
  CUSTOMER_COOKIE,
  CUSTOMER_MAX_AGE,
  getCustomerToken,
} from "@/lib/customer";

type Ctx = { params: Promise<{ action: string }> };

// The only fields forwarded to Laravel for each action
const FIELDS: Record<string, string[]> = {
  login: ["email", "password"],
  register: ["name", "email", "phone", "password", "password_confirmation"],
  google: ["credential"],
  facebook: ["access_token"],
};
const KEEP_AS_IS = new Set(["password", "password_confirmation"]);

function errorCode(status: number, data: { code?: string; errors?: Record<string, string[]> } | null) {
  if (data?.code) return data.code;
  if (status === 429) return "too_many";
  if (status === 422) {
    const e = data?.errors ?? {};
    if (e.email) return String(e.email[0]).includes("taken") ? "email_taken" : "email";
    if (e.phone) return "bad_phone";
    if (e.password) return "bad_password";
    return "invalid_data";
  }
  if (status === 401) return "invalid";
  return "generic";
}

export async function POST(req: Request, ctx: Ctx) {
  const { action } = await ctx.params;

  if (action === "logout") {
    const token = await getCustomerToken();
    if (token) {
      await fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        cache: "no-store",
      }).catch(() => {});
    }
    const out = NextResponse.json({ ok: true });
    out.cookies.set(CUSTOMER_COOKIE, "", { path: "/", maxAge: 0 });
    return out;
  }

  const fields = Object.prototype.hasOwnProperty.call(FIELDS, action) ? FIELDS[action] : undefined;
  if (!fields) return NextResponse.json({ code: "generic" }, { status: 404 });

  const body = await req.json().catch(() => ({}));
  const payload: Record<string, string> = {};
  for (const field of fields) {
    const value = body?.[field];
    if (typeof value === "string") {
      payload[field] = KEEP_AS_IS.has(field) ? value : value.trim();
    }
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}/customer/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ code: "offline" }, { status: 502 });
  }

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    return NextResponse.json({ code: errorCode(res.status, data) }, { status: res.status });
  }

  const out = NextResponse.json({
    ok: true,
    needsPhone: Boolean(data.created && !data.user?.phone),
  });
  out.cookies.set(CUSTOMER_COOKIE, data.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: CUSTOMER_MAX_AGE,
  });
  return out;
}