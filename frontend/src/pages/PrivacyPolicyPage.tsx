import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PolicyHero from "@/components/PrivacyPolicy/PolicyHero";
import PolicyContent from "@/components/PrivacyPolicy/PolicyContent";
import { usePrivacyPolicyContent } from "@/hooks/usePrivacyPolicyContent";

export default function PrivacyPolicyPage() {
  const [scrolled, setScrolled] = useState(false);
  const { data: policyData, loading } = usePrivacyPolicyContent();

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
        <PolicyHero
          heroEyebrow={loading ? undefined : policyData?.hero_eyebrow}
          heroTitle={loading ? undefined : policyData?.hero_title}
          bannerSlogan={loading ? undefined : policyData?.banner_slogan}
        />
        <PolicyContent policyData={policyData} loading={loading} />
        <Footer />
      </main>
    </>
  );
}