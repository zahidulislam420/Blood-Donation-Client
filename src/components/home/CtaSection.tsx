import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/motion/FadeIn";
import { buttonVariants } from "@/components/ui/button";
import { SectionWave } from "@/components/shared/SectionWave";

export function CtaSection() {
  return (
    <section className="wave-section bg-tint px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <FadeIn className="bg-crimson relative isolate mx-auto w-full max-w-7xl overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-center shadow-xl shadow-slate-900/10 sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-28 -z-10 size-72 rounded-full bg-primary/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 -left-16 -z-10 size-64 rounded-full bg-red-900/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="bg-dot-pattern pointer-events-none absolute inset-0 z-0 opacity-20"
        />
        <div className="relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-300">
            Your kindness matters
          </p>
          <h2 className="mx-auto mt-3 max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Be the reason someone gets another chance.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Join a community of donors ready to make a life-saving difference.
          </p>
          <Link
            href="/register"
            className={buttonVariants({
              variant: "outline",
              size: "lg",
              className:
                "mt-7 h-10 rounded-full border-transparent bg-card px-6 text-foreground shadow-none hover:bg-muted hover:text-foreground",
            })}
          >
            Become a donor
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      </FadeIn>
      <SectionWave tone="cream" />
    </section>
  );
}
