import { Heart, Search, UserRoundPlus } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { SectionWave } from "@/components/shared/SectionWave";

const STEPS = [
  {
    number: "01",
    icon: UserRoundPlus,
    title: "Register as a donor",
    description:
      "Create your account and add the details that help people find you.",
  },
  {
    number: "02",
    icon: Search,
    title: "Create or browse requests",
    description:
      "Share a blood request or look for someone nearby who can help.",
  },
  {
    number: "03",
    icon: Heart,
    title: "Donate and save a life",
    description:
      "Connect directly, donate when you can, and make a real difference.",
  },
];

export function HowItWorks() {
  return (
    <section className="wave-section bg-cream px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Simple steps, lasting impact
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Getting involved is easy. A few simple steps can help someone get
            the blood they need.
          </p>
        </FadeIn>

        <div className="relative mt-9 md:mt-12">
          <div
            aria-hidden="true"
            className="absolute left-[16.7%] right-[16.7%] top-8 hidden border-t-2 border-dotted border-primary/25 md:block"
          />
          <Stagger className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 md:gap-8">
            {STEPS.map(({ icon: Icon, ...step }) => (
              <StaggerItem key={step.number} className="h-full">
                <article className="card-premium relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-border bg-card px-6 py-7 text-center shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg motion-safe:hover:shadow-slate-900/10">
                  <span
                    aria-hidden="true"
                    className="absolute left-4 top-0 text-7xl font-extrabold leading-none text-primary/10"
                  >
                    {step.number}
                  </span>
                  <span className="icon-premium relative z-10 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
                    <Icon aria-hidden="true" className="size-7" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    {step.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
      <SectionWave tone="tint" />
    </section>
  );
}
