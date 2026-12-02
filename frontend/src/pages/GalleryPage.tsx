import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GalleryHero from "@/components/Gallery/GalleryHero";
import GalleryMoments from "@/components/Gallery/GalleryMoments";
import { useGalleryContent } from "@/hooks/useGalleryContent";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";

import type { GalleryImage } from "@/components/Gallery/GalleryMoments";

export default function GalleryPage() {
  const [scrolled, setScrolled] = useState(false);
  const { data, loading } = useGalleryContent();

  const galleryImages = useMemo((): GalleryImage[] => {
    if (!data?.items?.length) {
      return [];
    }

    return data.items
      .map((item) => ({
        id: `gallery-${item.id}`,
        src: item.image_url ?? "",
        alt: item.alt_text?.trim() || item.title?.trim() || "Gallery image",
        category: item.category_label?.trim() || "Uncategorized",
        categoryId: item.category_id,
        title: item.title ?? undefined,
      }))
      .filter((row) => row.src.length > 0);
  }, [data]);

  const filterCategories = useMemo(() => {
    if (!data?.categories?.length) return undefined;
    return data.categories
      .filter((c) => c.is_active !== false)
      .map((c) => ({
        id: c.id,
        label: c.label,
        icon_prefix: c.icon_prefix,
      }));
  }, [data]);

  useEffect(() => {
    window.scrollTo(0, 0);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <PacianoPublicPageShell loading={loading}>
      <Navbar scrolled={scrolled} activeNav="gallery" />
      <main className="overflow-hidden bg-[#F8F5EE]">
        <GalleryHero page={data?.page ?? null} />
        <GalleryMoments
          images={galleryImages}
          allMomentsLabel={data?.page?.all_moments_label ?? undefined}
          filterCategories={filterCategories}
          closingImageUrl={data?.page?.closing_image_url}
          closingLinePrimary={data?.page?.closing_line_primary}
          closingLineAccent={data?.page?.closing_line_accent}
        />
        <Footer />
      </main>
    </PacianoPublicPageShell>
  );
}