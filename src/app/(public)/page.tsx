import type { Metadata } from "next";
import { ContactSection } from "@/components/home/ContactSection";
import { BloodGroupStrip } from "@/components/home/BloodGroupStrip";
import { CtaSection } from "@/components/home/CtaSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { HeroBanner } from "@/components/home/HeroBanner";
import { HowItWorks } from "@/components/home/HowItWorks";
import { RecentRequests } from "@/components/home/RecentRequests";

export const metadata: Metadata = {
  title: "Home",
};

export default function HomePage() {
  return (
    <div className="public-page-shell flex flex-col">
      <HeroBanner />
      <BloodGroupStrip />
      <RecentRequests />
      <FeaturedSection />
      <HowItWorks />
      <CtaSection />
      <ContactSection />
    </div>
  );
}
