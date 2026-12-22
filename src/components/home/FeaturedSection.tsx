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
    <section className="px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Why donate with LifeDrop
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Make every act of kindness count
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            A simple, community-powered way to bring blood donors and people in
            need closer together.
          </p>
        </FadeIn>

        <Stagger className="mt-9 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <StaggerItem key={title} className="h-full">
              <Card className="h-full min-h-56 border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 sm:p-6">
                <span className="flex size-12 items-center justify-center rounded-xl bg-red-50 text-red-700">
                  <Icon aria-hidden="true" className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {description}
                </p>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
