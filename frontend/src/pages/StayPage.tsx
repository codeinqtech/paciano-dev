import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import StayPageContent from "@/components/stay/StayPageContent";
import { useStayPageContent } from "@/hooks/useStayPageContent";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";

export default function StayPage() {
  const [scrolled, setScrolled] = useState(false);
  const { loading } = useStayPageContent();

  useEffect(() => {
    window.scrollTo(0, 0);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <PacianoPublicPageShell loading={loading}>
      <Navbar scrolled={scrolled} activeNav="stay" />
      <main className="overflow-hidden bg-[#F8F5EE]">
        <StayPageContent />
      </main>
    </PacianoPublicPageShell>
  );
}