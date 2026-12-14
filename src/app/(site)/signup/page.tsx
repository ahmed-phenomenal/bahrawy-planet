import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm/AuthForm";
import { getCustomer } from "@/lib/customer";
import { safeNext } from "@/lib/safeNext";

export const dynamic = "force-dynamic";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next);
  if (await getCustomer()) redirect(next);
  return <AuthForm mode="signup" next={next} />;
}