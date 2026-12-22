import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";

const STEPS = [
  {
    number: "01",
    title: "Register as a donor",
    description:
      "Create your account and add the details that help people find you.",
  },
  {
    number: "02",
    title: "Create or browse requests",
    description:
      "Share a blood request or look for someone nearby who can help.",
  },
  {
    number: "03",
    title: "Donate and save a life",
    description:
      "Connect directly, donate when you can, and make a real difference.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-slate-50 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Simple steps, lasting impact
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How It Works
          </h2>
          <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
            Getting involved is easy. A few simple steps can help someone get
            the blood they need.
          </p>
        </FadeIn>

        <div className="relative mt-9 md:mt-12">
          <div
            aria-hidden="true"
            className="absolute left-[16.7%] right-[16.7%] top-8 hidden border-t-2 border-dashed border-red-200 md:block"
          />
          <Stagger className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3 md:gap-8">
            {STEPS.map((step) => (
              <StaggerItem key={step.number} className="h-full">
                <article className="relative flex h-full flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-7 text-center shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg motion-safe:hover:shadow-slate-900/10">
                  <span className="relative z-10 flex size-16 items-center justify-center rounded-full border-4 border-white bg-red-600 text-lg font-bold text-white shadow-md shadow-red-900/15">
                    {step.number}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-600">
                    {step.description}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
