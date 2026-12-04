import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutUs from "@/components/AboutUs";
import Accommodation from "@/components/Accommodation";
import GuestStories from "@/components/GuestStories";
import Location from "@/components/Location";
import Footer from "@/components/Footer";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";
import {
  HomeContentProvider,
  useHomeContent,
} from "@/hooks/useHomeContent";

export default function HomePage() {
  return (
    <HomeContentProvider>
      <HomePageInner />
    </HomeContentProvider>
  );
}

function HomePageInner() {
  const [scrolled, setScrolled] = useState(false);
  const { loading } = useHomeContent();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 60);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (loading) return;

    const scrollToHashTarget = () => {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw) return;
      const target = document.getElementById(raw);
      if (!target) return;
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    };

    scrollToHashTarget();
    window.addEventListener("hashchange", scrollToHashTarget);
    return () => window.removeEventListener("hashchange", scrollToHashTarget);
  }, [loading]);

  return (
    <PacianoPublicPageShell loading={loading} showContentWhileLoading>
      <Navbar scrolled={scrolled} activeNav="home" />
      <main className="overflow-hidden bg-[#ece6d8]">
        <HeroSection />
        <AboutUs />
        <Accommodation />
        <GuestStories />
        <Location />
        <Footer homeLocationMapOverlap />
      </main>
    </PacianoPublicPageShell>
  );
}