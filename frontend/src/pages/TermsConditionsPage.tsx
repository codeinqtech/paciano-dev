import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TermsHero from "@/components/TermsConditions/TermsHero";
import TermsContent from "@/components/TermsConditions/TermsContent";
import policyMountains from "@/images/privacy/privacy-mountain.png";
import api from "@/services/api";

interface TermsSection {
  id: number;
  icon: string | null;
  label: string;
  content: string | null;
  is_active: boolean | number | string;
  sort_order?: number;
}

interface TermsData {
  id?: number;
  banner: string | null;
  banner_url: string | null;
  content: string | null;
  sections: TermsSection[];
}

interface TermsApiResponse {
  success?: boolean;
  message?: string;
  data: TermsData | null;
}

export default function TermsConditionsPage() {
  const [scrolled, setScrolled] = useState(false);
  const [termsData, setTermsData] = useState<TermsData | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const onScroll = () => setScrolled(window.scrollY > 40);

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const fetchTermsAndConditions = async () => {
      try {
        const response = await api.get<TermsApiResponse>(
          "/terms-and-conditions"
        );

        setTermsData(response.data.data);
      } catch (error) {
        console.error("Terms & Conditions fetch error:", error);
      }
    };

    fetchTermsAndConditions();
  }, []);

  const today = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <>
      <Navbar scrolled={scrolled} activeNav="home" />

      <main className="overflow-hidden bg-[#F8F5EE]">
        <TermsHero bannerSrc={termsData?.banner_url ?? null} />

        <TermsContent
          landscapeSrc={policyMountains}
          lastUpdated={today}
          content={termsData?.content ?? null}
          sections={termsData?.sections ?? []}
        />

        <Footer />
      </main>
    </>
  );
}
