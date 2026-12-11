import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import StayPageContent from "@/components/Stay/StayPageContent";
import { StayPageCmsProvider } from "@/components/Stay/StayPageCmsContext";
import {
  HomeContentProvider,
  useHomeContent,
} from "@/hooks/useHomeContent";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";

function StayPageBody() {
  const [scrolled, setScrolled] = useState(false);
  const { loading: homeLoading } = useHomeContent();
  // Day/Escape CMS refetches silently in the background — only gate on home/stays data.
  const loading = homeLoading;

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

export default function StayPage() {
  return (
    <HomeContentProvider>
      <StayPageCmsProvider>
        <StayPageBody />
      </StayPageCmsProvider>
    </HomeContentProvider>
  );
}