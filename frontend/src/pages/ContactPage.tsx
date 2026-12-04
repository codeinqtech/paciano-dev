import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactHero from "@/components/ContactUs/ContactUsHero";
import ContactInfo from "@/components/ContactUs/ContactInfo";
import ContactForm from "@/components/ContactUs/ContactForm";
import ContactStory from "@/components/ContactUs/ContactStory";
import { useContactPageContent } from "@/hooks/useContactPageContent";
import PacianoPublicPageShell from "@/components/PacianoPublicPageShell";
import { ContactPageProvider } from "@/context/ContactPageContext";

const PARCHMENT = "#eee9dc";

export default function ContactPage() {
  const [scrolled, setScrolled] = useState(false);
  const { loading, page, details } = useContactPageContent();

  useEffect(() => {
    window.scrollTo(0, 0);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <PacianoPublicPageShell loading={loading}>
      <ContactPageProvider page={page} details={details}>
        <Navbar scrolled={scrolled} activeNav="contact" />
        <main style={{ background: PARCHMENT }}>
          <ContactHero />
          <ContactInfo />
          <ContactForm />
          <ContactStory />
          <div className="relative isolate">
            <Footer contactOverlap />
          </div>
        </main>
      </ContactPageProvider>
    </PacianoPublicPageShell>
  );
}