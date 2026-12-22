import Link from "next/link";
import { Droplet } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <section className="card-premium w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <Link href="/" className="mx-auto inline-flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
            <Droplet aria-hidden="true" className="size-5 fill-current" />
          </span>
          <span className="text-xl font-bold text-foreground">LifeDrop</span>
        </Link>
        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          404 — Page not found
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          The page may have moved, or the address may be incorrect.
        </p>
        <Link
          href="/"
          className={buttonVariants({ className: "mt-7" })}
        >
          Back to Home
        </Link>
      </section>
    </main>
  );
}
