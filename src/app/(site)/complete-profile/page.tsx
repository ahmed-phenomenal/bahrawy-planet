import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm/AuthForm";
import { getCustomer } from "@/lib/customer";
import { safeNext } from "@/lib/safeNext";

export const dynamic = "force-dynamic";

export default async function CompleteProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next);
  const customer = await getCustomer();
  if (!customer) redirect("/login");
  if (customer.phone) redirect(next);
  return <AuthForm mode="complete" next={next} />;
}