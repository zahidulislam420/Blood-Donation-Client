"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { LoaderCircle, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { siteConfig } from "@/lib/site-config";
import { SectionWave } from "@/components/shared/SectionWave";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const CONTACT_DETAILS = [
  {
    icon: Phone,
    label: "Phone",
    value: siteConfig.phoneDisplay,
    href: siteConfig.phoneHref,
  },
  {
    icon: Mail,
    label: "Email",
    value: siteConfig.email,
    href: `mailto:${siteConfig.email}`,
  },
  {
    icon: MapPin,
    label: "Address",
    value: siteConfig.address,
  },
];

export function ContactSection() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  async function onSubmit() {
    await new Promise((resolve) => setTimeout(resolve, 700));
    toast.success("Thanks! We will get back to you soon.");
    reset();
  }

  return (
    <section
      id="contact"
      className="wave-section bg-cream px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            We&apos;re here to help
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Contact Us
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Have a question about donating or need help using LifeDrop? Reach
            out and our team will be glad to help.
          </p>
        </FadeIn>

        <div className="mt-10 grid gap-5 lg:grid-cols-2 lg:gap-8">
          <FadeIn className="h-full">
            <div className="card-premium h-full rounded-2xl border border-border bg-background p-6 sm:p-8">
              <h3 className="text-xl font-semibold text-foreground">
                Get in touch
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Our team is here to support you.
              </p>
              <ul className="mt-8 space-y-6">
                {CONTACT_DETAILS.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex items-center gap-4">
                    <span className="icon-premium flex size-12 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm ring-1 ring-primary/20">
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {label}
                      </p>
                      {href ? (
                        <a
                          href={href}
                          className="mt-1 inline-block break-words text-sm font-medium text-foreground transition-colors hover:text-primary sm:text-base"
                        >
                          {value}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm font-medium text-foreground sm:text-base">
                          {value}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>

          <Stagger className="h-full">
            <StaggerItem className="h-full">
              <Card className="card-premium h-full border border-border bg-card shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-xl motion-safe:hover:shadow-slate-900/10">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-foreground">
                    Send us a message
                  </CardTitle>
                  <CardDescription>
                    Fill out the form and we&apos;ll be in touch.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form
                    className="space-y-5"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                  >
                    <div className="space-y-2">
                      <Label htmlFor="contact-name">Name</Label>
                      <Input
                        id="contact-name"
                        autoComplete="name"
                        placeholder="Your name"
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? "contact-name-error" : undefined
                        }
                        {...register("name")}
                      />
                      {errors.name?.message && (
                        <p
                          id="contact-name-error"
                          className="text-sm text-destructive"
                          role="alert"
                        >
                          {errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-email">Email address</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        autoComplete="email"
                        placeholder="Your email address"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? "contact-email-error" : undefined
                        }
                        {...register("email")}
                      />
                      {errors.email?.message && (
                        <p
                          id="contact-email-error"
                          className="text-sm text-destructive"
                          role="alert"
                        >
                          {errors.email.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-message">Message</Label>
                      <Textarea
                        id="contact-message"
                        className="min-h-32 resize-y"
                        placeholder="How can we help?"
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? "contact-message-error" : undefined
                        }
                        {...register("message")}
                      />
                      {errors.message?.message && (
                        <p
                          id="contact-message-error"
                          className="text-sm text-destructive"
                          role="alert"
                        >
                          {errors.message.message}
                        </p>
                      )}
                    </div>

                    <Button
                      type="submit"
                      size="lg"
                      className="h-10 w-full"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 animate-spin"
                          />
                          Sending...
                        </>
                      ) : (
                        "Send message"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </StaggerItem>
          </Stagger>
        </div>
      </div>
      <SectionWave tone="crimson" />
    </section>
  );
}
