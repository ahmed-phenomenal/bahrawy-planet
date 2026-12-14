import { NextResponse } from "next/server";
import { API_URL } from "@/lib/auth";

// The Shop asks for one type at a time: /api/products?type=gifts
export async function GET(req: Request) {
  const type = new URL(req.url).searchParams.get("type") ?? "";
  if (type && !/^[a-z]+$/.test(type)) {
    return NextResponse.json([], { status: 400 });
  }

  try {
    const res = await fetch(
      `${API_URL}/products${type ? `?type=${type}` : ""}`,
      { headers: { Accept: "application/json" }, cache: "no-store" }
    );
    if (!res.ok) return NextResponse.json([], { status: res.status });
    return NextResponse.json(await res.json());
  } catch {
    return NextResponse.json([], { status: 502 });
  }
}