import {
  Clock3,
  HeartHandshake,
  Search,
  ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { SectionWave } from "@/components/shared/SectionWave";

const FEATURES = [
  {
    icon: Search,
    title: "Find donors fast",
    description:
      "Connect with nearby donors and find the support a patient needs sooner.",
  },
  {
    icon: ShieldCheck,
    title: "Verified and active donors",
    description:
      "Find community members who are ready to respond when a request comes in.",
  },
  {
    icon: Clock3,
    title: "Request in minutes",
    description:
      "Create a clear blood request quickly and keep the important details together.",
  },
  {
    icon: HeartHandshake,
    title: "Free and community driven",
    description:
      "Be part of a welcoming community working together to help save lives.",
  },
];

export function FeaturedSection() {
  return (
    <section className="wave-section bg-tint px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Why donate with LifeDrop
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Make every act of kindness count
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            A simple, community-powered way to bring blood donors and people in
            need closer together.
          </p>
        </FadeIn>

        <Stagger className="mt-9 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <StaggerItem key={title} className="h-full">
              <Card className="card-premium h-full min-h-56 border border-border bg-card p-5 shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 sm:p-6">
                <span className="icon-premium flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {description}
                </p>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
      <SectionWave tone="cream" />
    </section>
  );
}
