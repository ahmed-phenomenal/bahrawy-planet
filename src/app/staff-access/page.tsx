import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminLogin from "@/components/admin/AdminLogin/AdminLogin";

// The staff login page should not appear in search engines
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function StaffAccessPage() {
  const session = await getSession();
  if (session) redirect(session.role === "admin" ? "/admin" : "/employee");
  return <AdminLogin />;
}