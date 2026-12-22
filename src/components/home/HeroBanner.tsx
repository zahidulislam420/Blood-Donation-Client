import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";

const HIGHLIGHTS = ["Free to join", "Verified donors", "Across Bangladesh"];

export function HeroBanner() {
  return (
    <section className="px-4 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8 lg:px-8 lg:pt-10">
      <div className="relative isolate mx-auto w-full max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-red-950 px-6 py-10 shadow-xl shadow-slate-900/10 sm:px-10 sm:py-12 lg:px-14 lg:py-16">
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-24 -z-10 size-72 rounded-full border-[34px] border-red-500/10 sm:size-96"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-36 left-[38%] -z-10 size-72 rounded-full bg-red-600/10 blur-3xl"
        />

        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-8">
          <Stagger className="max-w-2xl" animateOnLoad>
            <StaggerItem>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-red-300">
                Give blood. Give hope.
              </p>
            </StaggerItem>
            <StaggerItem className="mt-4">
              <h1 className="text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Save lives with the gift of blood donation.
              </h1>
            </StaggerItem>
            <StaggerItem className="mt-5 max-w-xl">
              <p className="text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                Every donation brings hope closer. Join a caring community
                across Bangladesh and help connect people with the blood they
                need.
              </p>
            </StaggerItem>

            <StaggerItem className="mt-8">
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className={buttonVariants({
                    variant: "default",
                    size: "lg",
                    className:
                      "h-11 w-full px-5 shadow-lg shadow-red-950/30 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] sm:w-auto",
                  })}
                >
                  Join as a donor
                </Link>
                <Link
                  href="/search"
                  className={buttonVariants({
                    variant: "outline",
                    size: "lg",
                    className:
                      "h-11 w-full border-white/30 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] sm:w-auto",
                  })}
                >
                  Search Donors
                </Link>
              </div>
            </StaggerItem>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {HIGHLIGHTS.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-center gap-2 text-sm font-medium text-slate-200"
                >
                  <CheckCircle2
                    aria-hidden="true"
                    className="size-4 text-red-300"
                  />
                  {highlight}
                </li>
              ))}
            </ul>
          </Stagger>

          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <svg
              aria-hidden="true"
              viewBox="0 0 480 380"
              className="mx-auto w-full max-w-[28rem]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <linearGradient
                  id="drop-gradient"
                  x1="176"
                  y1="43"
                  x2="320"
                  y2="310"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#F87171" />
                  <stop offset="1" stopColor="#B91C1C" />
                </linearGradient>
                <linearGradient
                  id="heart-gradient"
                  x1="204"
                  y1="160"
                  x2="282"
                  y2="244"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="white" />
                  <stop offset="1" stopColor="#FECACA" />
                </linearGradient>
                <filter
                  id="drop-shadow"
                  x="88"
                  y="17"
                  width="304"
                  height="350"
                  filterUnits="userSpaceOnUse"
                  colorInterpolationFilters="sRGB"
                >
                  <feGaussianBlur stdDeviation="13" />
                </filter>
              </defs>
              <circle
                cx="240"
                cy="190"
                r="153"
                fill="#FCA5A5"
                fillOpacity=".06"
                stroke="white"
                strokeOpacity=".12"
                strokeWidth="1.5"
              />
              <circle
                cx="240"
                cy="190"
                r="119"
                fill="white"
                fillOpacity=".025"
                stroke="white"
                strokeOpacity=".1"
                strokeDasharray="4 10"
              />
              <path
                d="M240 48c-18 37-77 108-77 168a77 77 0 1 0 154 0c0-60-59-131-77-168Z"
                fill="#EF4444"
                fillOpacity=".35"
                filter="url(#drop-shadow)"
              />
              <path
                d="M240 58c-17 34-68 100-68 155a68 68 0 1 0 136 0c0-55-51-121-68-155Z"
                fill="url(#drop-gradient)"
                stroke="#FCA5A5"
                strokeOpacity=".65"
                strokeWidth="2"
              />
              <path
                d="M206 116c-14 21-25 43-28 63"
                stroke="white"
                strokeOpacity=".55"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M240 173c-16-19-47-10-47 15 0 29 47 57 47 57s47-28 47-57c0-25-31-34-47-15Z"
                fill="url(#heart-gradient)"
              />
              <circle cx="130" cy="111" r="7" fill="#FCA5A5" fillOpacity=".8" />
              <circle cx="344" cy="258" r="5" fill="#FCA5A5" fillOpacity=".7" />
              <path
                d="m349 108 5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2 5-10Z"
                fill="#FCA5A5"
                fillOpacity=".75"
              />
              <path
                d="m133 271 4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1 4-8Z"
                fill="#FCA5A5"
                fillOpacity=".65"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
