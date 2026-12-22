import Link from "next/link";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { BLOOD_GROUPS } from "@/lib/constants";

export function BloodGroupStrip() {
  return (
    <section className="bg-tint px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Find your match
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Search by blood group
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Choose a blood group to find donors in your community.
          </p>
        </FadeIn>

        <Stagger className="mt-8 flex flex-wrap justify-center gap-3">
          {BLOOD_GROUPS.map((bloodGroup) => (
            <StaggerItem key={bloodGroup}>
              <Link
                href={`/search?bloodGroup=${encodeURIComponent(bloodGroup)}`}
                className="flex min-h-12 min-w-16 items-center justify-center rounded-full border border-primary/25 bg-card px-5 text-base font-bold text-primary shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:bg-primary/10 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                {bloodGroup}
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
