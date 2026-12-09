import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DiningHero from "@/components/Dining/DiningHero";
import DiningSpacesSection from "@/components/Dining/DiningSpaces";
import PacianoAdvantageSection from "@/components/PacianoAdvantage/PacianoAdvantageSection";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";
import { useDiningPageContent } from "@/hooks/useDiningPageContent";
import { useEventsContent } from "@/hooks/useEventsContent";

export default function DiningPage() {
  const [scrolled, setScrolled] = useState(false);
  const { data, loading } = useDiningPageContent();
  const { data: eventsData } = useEventsContent();

  useEffect(() => {
    window.scrollTo(0, 0);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <PacianoPublicPageShell loading={loading}>
      <Navbar scrolled={scrolled} activeNav="dining" />
      <main className="overflow-hidden bg-[#F8F5EE]">
        <DiningHero page={data?.page} />
        <DiningSpacesSection
          page={data?.page}
          highlights={data?.highlights}
          spaces={data?.spaces}
        />
        <PacianoAdvantageSection
          slides={eventsData?.advantage_slides}
          compactTop
        />
        <Footer />
      </main>
    </PacianoPublicPageShell>
  );
}