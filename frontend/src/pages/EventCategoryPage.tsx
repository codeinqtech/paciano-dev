import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventTypeHero from "@/components/EventType/EventTypeHero";
import EventTypeAdvantage from "@/components/EventType/EventTypeAdvantage";
import EventsTypeVenues from "@/components/EventType/EventTypeVenues";
import { useEventsContent } from "@/hooks/useEventsContent";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";
import { buildEventCategoryPageConfig } from "@/lib/eventCategoryFallback";

interface EventCategoryPageProps {
  path: string;
}

export default function EventCategoryPage({ path }: EventCategoryPageProps) {
  const [scrolled, setScrolled] = useState(false);
  const { data, loading } = useEventsContent();
  const isWedding = path === "/events/weddings";

  const config = useMemo(
    () => buildEventCategoryPageConfig(isWedding, data),
    [isWedding, data],
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [path]);

  return (
    <PacianoPublicPageShell loading={loading}>
      <Navbar scrolled={scrolled} activeNav="events" />
      <main className="overflow-hidden bg-[#F8F5EE]">
        <EventTypeHero {...config.hero} />
        <EventTypeAdvantage {...config.advantage} />
        <EventsTypeVenues {...config.venues} />
      </main>
      <Footer />
    </PacianoPublicPageShell>
  );
}