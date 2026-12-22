import { HeartHandshake } from "lucide-react";

interface WelcomeSectionProps {
  userName: string;
}

export function WelcomeSection({ userName }: WelcomeSectionProps) {
  return (
    <section
      aria-label="Welcome"
      className="bg-crimson relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-red-950 px-5 py-7 shadow-lg shadow-slate-900/10 sm:px-8 sm:py-9 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="absolute -right-10 -top-20 -z-10 size-64 rounded-full border-[32px] border-primary/10 sm:-right-4 sm:-top-24 sm:size-80"
      />
      <div className="flex items-start gap-4 sm:items-center sm:gap-6">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-red-950/40 sm:size-14">
          <HeartHandshake aria-hidden="true" className="size-6 sm:size-7" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-300">
            LifeDrop community
          </p>
          <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
            Welcome, {userName}!
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Every act of kindness can save a life. Thank you for being here for
            someone in need.
          </p>
        </div>
      </div>
    </section>
  );
}
