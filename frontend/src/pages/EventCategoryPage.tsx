import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import EventTypeHero from "@/components/EventType/EventTypeHero";
import EventTypeAdvantage from "@/components/EventType/EventTypeAdvantage";
import EventsTypeVenues from "@/components/EventType/EventTypeVenues";
import { useEventsContent, type EventsContentCms } from "@/hooks/useEventsContent";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";
import { toAppPath } from "@/lib/appBase";

interface EventCategoryPageProps {
  path: string;
}

function buildCategoryConfig(
  isWedding: boolean,
  cms: EventsContentCms | null,
) {
  if (!cms) return null;
  const key = isWedding ? "wedding" : "corporate";
  const cat = cms.categories?.[key];
  if (!cat) return null;

  const hero = cat.page.hero;
  const adv = cat.page.advantage;
  const venues = cat.page.venues;

  return {
    hero: {
      eventType: hero.event_type ?? "",
      titleLine1: hero.title_line1 ?? "",
      titleLine2: hero.title_line2 ?? "",
      description: hero.description ?? "",
      image: hero.image_url ?? "",
      ctaText: "Enquire Now",
      ctaHref: toAppPath("/contact"),
    },
    advantage: {
      eyebrow: adv.eyebrow ?? "",
      titleLine1: adv.title_line1 ?? "",
      titleLine2: adv.title_line2 ?? "",
      description: adv.description ?? "",
      features: cat.experience_items.map((item) => ({
        title: item.title,
        description: (item.description?.trim() || item.title) ?? "",
        icon: item.icon_key ?? "sparkles",
      })),
      images: (cat.advantage_images ?? [])
        .filter((item) => item.image_url)
        .map((item) => ({
          src: item.image_url as string,
          alt: item.title ?? "",
        })),
    },
    venues: {
      eyebrow: venues.eyebrow ?? "",
      title1: venues.title1 ?? "",
      title2: venues.title2 ?? "",
      description: venues.description ?? "",
      items: cat.venue_items
        .filter((item) => item.image_url)
        .map((item) => ({
          title: item.title,
          description: item.description ?? "",
          image: item.image_url as string,
          capacity: item.capacity ?? "",
          setup: item.setup ?? "",
        })),
    },
  };
}

export default function EventCategoryPage({ path }: EventCategoryPageProps) {
  const [scrolled, setScrolled] = useState(false);
  const { data, loading } = useEventsContent();
  const isWedding = path === "/events/weddings";

  const config = useMemo(
    () => buildCategoryConfig(isWedding, data),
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
      {config ? (
        <main className="overflow-hidden bg-[#F8F5EE]">
          <EventTypeHero {...config.hero} />
          <EventTypeAdvantage {...config.advantage} />
          <EventsTypeVenues {...config.venues} />
        </main>
      ) : null}
      <Footer />
    </PacianoPublicPageShell>
  );
}