import { API_URL } from "@/lib/auth";

// Serves book and product pictures from the backend (only the covers folder)
const SEGMENT = /^[A-Za-z0-9._-]+$/;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;

  if (
    !Array.isArray(path) ||
    path.length < 2 ||
    path[0] !== "covers" ||
    path.some((p) => !SEGMENT.test(p) || p === "." || p === ".." || p.includes(".."))
  ) {
    return new Response("Not found", { status: 404 });
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}/files/${path.join("/")}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
  } catch {
    return new Response("Bad gateway", { status: 502 });
  }

  const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
  if (!res.ok || !TYPES.has(type)) {
    return new Response("Not found", { status: res.ok ? 404 : res.status });
  }

  return new Response(res.body, {
    status: 200,
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}