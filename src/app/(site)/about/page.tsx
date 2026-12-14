import Home from "@/components/Home/Home";
import About from "@/components/About/About";
import Footer from "@/components/Footer/Footer";

export const dynamic = "force-dynamic";

export default function AboutPage() {
  return (
    <>
      <Home />
      <About />
      <Footer />
    </>
  );
}