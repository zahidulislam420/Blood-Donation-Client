import { ContactSection } from "@/components/home/ContactSection";
import { FeaturedSection } from "@/components/home/FeaturedSection";
import { HeroBanner } from "@/components/home/HeroBanner";
import { HowItWorks } from "@/components/home/HowItWorks";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HeroBanner />
      <FeaturedSection />
      <HowItWorks />
      <ContactSection />
    </div>
  );
}
