import Navbar from "@/components/Navbar/Navbar";
import LangProvider from "@/components/LangProvider/LangProvider";
import { getCustomer } from "@/lib/customer";
import { getLang } from "@/lib/langServer";
import "./site.css";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [lang, customer] = await Promise.all([getLang(), getCustomer()]);

  return (
    <LangProvider lang={lang}>
      <Navbar
        customer={
          customer ? { name: customer.name, cartCount: customer.cartCount } : null
        }
      />
      <main>{children}</main>
    </LangProvider>
  );
}