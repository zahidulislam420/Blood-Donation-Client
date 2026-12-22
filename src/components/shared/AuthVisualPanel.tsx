import Link from "next/link";
import { Droplet } from "lucide-react";

export function AuthVisualPanel() {
  return (
    <aside className="relative hidden min-h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-red-700 via-red-600 to-red-500 p-8 text-white lg:flex lg:p-10">
      <div
        aria-hidden="true"
        className="bg-dot-pattern pointer-events-none absolute inset-0 opacity-20"
      />
      <div
        aria-hidden="true"
        className="absolute -left-28 -top-24 size-80 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -right-24 size-80 rounded-full bg-red-950/20 blur-3xl"
      />

      <Link href="/" className="relative z-10 inline-flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 shadow-lg">
          <Droplet aria-hidden="true" className="size-6 fill-current" />
        </span>
        <span className="text-xl font-bold tracking-tight">LifeDrop</span>
      </Link>

      <div className="relative z-10 mx-auto my-8 flex w-full max-w-sm flex-1 flex-col items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute size-64 rounded-full border border-white/20 sm:size-72"
        />
        <div
          aria-hidden="true"
          className="absolute size-52 rounded-full bg-white/10 blur-2xl sm:size-60"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 240 270"
          className="relative z-10 w-44 drop-shadow-2xl sm:w-52"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M120 18C101 55 50 112 50 170a70 70 0 1 0 140 0c0-58-51-115-70-152Z"
            fill="white"
            fillOpacity=".95"
          />
          <path
            d="M120 122c-15-17-41-9-41 14 0 25 41 49 41 49s41-24 41-49c0-23-26-31-41-14Z"
            fill="#DC2626"
          />
          <path
            d="M94 73c-8 13-14 27-17 39"
            stroke="white"
            strokeLinecap="round"
            strokeOpacity=".8"
            strokeWidth="8"
          />
        </svg>
        <span className="absolute left-0 top-[22%] rounded-2xl border border-white/20 bg-white/15 px-4 py-3 text-sm font-semibold shadow-lg backdrop-blur">
          A+ donor nearby
        </span>
        <span className="absolute bottom-[20%] right-0 rounded-2xl border border-white/20 bg-white/15 px-4 py-3 text-sm font-semibold shadow-lg backdrop-blur">
          One act. Many tomorrows.
        </span>
      </div>

      <div className="relative z-10 max-w-sm">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-100">
          Give a little. Change a life.
        </p>
        <p className="mt-3 text-sm leading-6 text-white/85">
          Join a caring community connecting blood donors with people who need
          them.
        </p>
      </div>
    </aside>
  );
}
