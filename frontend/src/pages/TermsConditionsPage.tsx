import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TermsHero from "@/components/TermsConditions/TermsHero";
import TermsContent from "@/components/TermsConditions/TermsContent";
import policyMountains from "@/images/privacy/privacy-mountain.png";
import { useTermsAndConditionsContent } from "@/hooks/useTermsAndConditionsContent";

export default function TermsConditionsPage() {
  const [scrolled, setScrolled] = useState(false);
  const { pageData, loading } = useTermsAndConditionsContent();

  useEffect(() => {
    window.scrollTo(0, 0);

    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Navbar scrolled={scrolled} activeNav="home" />

      <main className="overflow-hidden bg-[#F8F5EE]">
        <TermsHero bannerSrc={loading ? null : pageData.banner_url} />

        <TermsContent
          landscapeSrc={policyMountains}
          lastUpdated={pageData.last_updated}
          contactHelpText={pageData.contact_help_text}
          contactEmail={pageData.contact_email}
          content={pageData.content}
          sections={pageData.sections}
        />

        <Footer />
      </main>
    </>
  );
}