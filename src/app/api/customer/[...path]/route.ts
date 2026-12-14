import { NextResponse } from "next/server";
import { API_URL } from "@/lib/auth";
import { CUSTOMER_COOKIE, getCustomerToken } from "@/lib/customer";

type Ctx = { params: Promise<{ path: string[] }> };

// Only these Laravel endpoints can be reached through this proxy
const ALLOWED = new Set(["me", "profile", "cart"]);

async function handle(req: Request, ctx: Ctx) {
  const token = await getCustomerToken();
  if (!token) {
    return NextResponse.json({ message: "Please sign in." }, { status: 401 });
  }

  const { path } = await ctx.params;
  if (
    path.length > 2 ||
    !ALLOWED.has(path[0]) ||
    path.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))
  ) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };

  let body: string | undefined;
  if (req.method === "POST" || req.method === "PUT") {
    body = await req.text();
    headers["Content-Type"] = "application/json";
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}/customer/${path.join("/")}`, {
      method: req.method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json({ code: "offline" }, { status: 502 });
  }

  const out = new NextResponse(await res.text(), {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
  // Expired or revoked token: forget it
  if (res.status === 401) out.cookies.set(CUSTOMER_COOKIE, "", { path: "/", maxAge: 0 });
  return out;
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };