import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { SectionWave } from "@/components/shared/SectionWave";

const HIGHLIGHTS = ["Free to join", "Verified donors", "Across Bangladesh"];
const STATS = [
  { value: "10K+", label: "Donors" },
  { value: "5K+", label: "Lives saved" },
  { value: "64", label: "Districts" },
];

export function HeroBanner() {
  return (
    <section className="wave-section bg-hero relative isolate overflow-hidden bg-gradient-to-br from-primary/5 via-background to-card px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div
        aria-hidden="true"
        className="bg-dot-pattern pointer-events-none absolute inset-0 z-0 opacity-25"
      />
      <div
        aria-hidden="true"
        className="absolute -left-28 -top-24 -z-10 size-80 rounded-full bg-primary/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-44 right-0 -z-10 size-96 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-10">
        <Stagger className="max-w-2xl" animateOnLoad>
          <StaggerItem>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-primary shadow-sm sm:text-sm">
              <Sparkles aria-hidden="true" className="size-4" />
              Save a life today
            </p>
          </StaggerItem>

          <StaggerItem className="mt-6">
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Save lives with the{" "}
              <span className="text-primary">gift of blood donation.</span>
            </h1>
          </StaggerItem>

          <StaggerItem className="mt-5 max-w-xl">
            <p className="text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Every donation brings hope closer. Join a caring community across
              Bangladesh and help connect people with the blood they need.
            </p>
          </StaggerItem>

          <StaggerItem className="mt-6">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {HIGHLIGHTS.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-primary"
                  />
                  {highlight}
                </li>
              ))}
            </ul>
          </StaggerItem>

          <StaggerItem className="mt-8">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "default",
                  size: "lg",
                  className: "h-10 w-full px-5 sm:w-auto",
                })}
              >
                Join as a donor
              </Link>
              <Link
                href="/search"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-10 w-full px-5 sm:w-auto",
                })}
              >
                Search Donors
              </Link>
            </div>
          </StaggerItem>

          <StaggerItem className="mt-8">
            <div className="stats-strip-light grid max-w-lg grid-cols-3 divide-x divide-border">
              {STATS.map((stat) => (
                <div key={stat.label} className="px-3 first:pl-0 last:pr-0">
                  <p className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </StaggerItem>
        </Stagger>

        <div className="relative mx-auto flex min-h-[340px] w-full max-w-md items-center justify-center sm:min-h-[400px] lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute size-64 rounded-full bg-primary/20 blur-3xl sm:size-80"
          />
          <div
            aria-hidden="true"
            className="animate-soft-pulse absolute size-64 rounded-full border border-primary/20 sm:size-80"
          />
          <div
            aria-hidden="true"
            className="absolute size-52 rounded-full border border-dashed border-primary/25 sm:size-64"
          />

          <svg
            aria-hidden="true"
            viewBox="0 0 300 320"
            className="relative z-10 w-56 drop-shadow-2xl drop-shadow-red-900/15 sm:w-64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient
                id="lifedrop-hero-gradient"
                x1="70"
                y1="45"
                x2="236"
                y2="276"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#F87171" />
                <stop offset="1" stopColor="#B91C1C" />
              </linearGradient>
              <linearGradient
                id="lifedrop-heart-gradient"
                x1="113"
                y1="132"
                x2="190"
                y2="207"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="white" />
                <stop offset="1" stopColor="#FEE2E2" />
              </linearGradient>
            </defs>
            <path
              d="M150 24C128 65 69 132 69 198a81 81 0 1 0 162 0c0-66-59-133-81-174Z"
              fill="url(#lifedrop-hero-gradient)"
              stroke="#FCA5A5"
              strokeWidth="3"
            />
            <path
              d="M150 140c-17-20-48-10-48 16 0 29 48 57 48 57s48-28 48-57c0-26-31-36-48-16Z"
              fill="url(#lifedrop-heart-gradient)"
            />
            <path
              d="M119 82c-9 15-17 32-20 46"
              stroke="white"
              strokeLinecap="round"
              strokeOpacity=".7"
              strokeWidth="9"
            />
          </svg>

          <div className="absolute left-0 top-[18%] z-20 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg shadow-slate-900/10 sm:left-4">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-lg font-extrabold text-primary">
              A+
            </span>
            <span>
              <span className="block text-sm font-bold text-foreground">
                A+ needed
              </span>
              <span className="block text-xs text-muted-foreground">Dhaka, today</span>
            </span>
          </div>

          <div className="absolute bottom-[16%] right-0 z-20 flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg shadow-slate-900/10 sm:right-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block text-sm font-bold text-foreground">
                Donor found
              </span>
              <span className="block text-xs text-muted-foreground">
                Help is on the way
              </span>
            </span>
          </div>
        </div>
      </div>
      <SectionWave tone="tint" />
    </section>
  );
}
