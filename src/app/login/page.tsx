"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, HeartHandshake, LoaderCircle } from "lucide-react";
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
import { authClient } from "@/lib/auth-client";
import { AuthVisualPanel } from "@/components/shared/AuthVisualPanel";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function getLoginRedirectPath(): string {
  const redirectPath = new URLSearchParams(window.location.search).get(
    "redirect",
  );

  if (
    redirectPath?.startsWith("/") &&
    !redirectPath.startsWith("//") &&
    !redirectPath.startsWith("/\\")
  ) {
    return redirectPath;
  }

  return "/dashboard";
}

export default function LoginPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      toast.success("You are now signed in.");
      router.replace(getLoginRedirectPath());
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again.",
      );
    }
  }

  useEffect(() => {
    if (isPending || !session) {
      return;
    }

    router.replace(getLoginRedirectPath());
  }, [isPending, router, session]);

  if (isPending || session) {
    return (
      <main
        className="auth-page-shell bg-hero flex flex-1 items-center justify-center bg-background px-4 py-10 sm:px-6 sm:py-14"
        role="status"
        aria-label="Checking your session"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <LoaderCircle
            aria-hidden="true"
            className="size-8 animate-spin text-primary"
          />
          <p className="text-sm font-medium text-muted-foreground">
            Checking your session...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page-shell bg-hero flex flex-1 items-center justify-center bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-slate-900/10 lg:min-h-[680px] lg:grid-cols-[0.9fr_1.1fr]">
        <AuthVisualPanel />
        <section className="mx-auto flex w-full max-w-md flex-col justify-center px-5 py-8 sm:px-8 lg:max-w-none lg:px-12 lg:py-12">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HeartHandshake aria-hidden="true" className="size-7" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Blood Donation
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Welcome back
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground sm:text-base">
            Sign in to continue supporting your donor community.
          </p>
        </div>

        <Card className="card-premium border border-border bg-card shadow-xl shadow-slate-900/5">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-foreground">
              Sign in to your account
            </CardTitle>
            <CardDescription>
              Enter the email and password associated with your account.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-5"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <div className="space-y-2">
                <Label htmlFor="login-email">Email address</Label>
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email address"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? "login-email-error" : undefined
                  }
                  {...register("email")}
                />
                {errors.email?.message && (
                  <p
                    id="login-email-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                  {...register("password")}
                />
                {errors.password?.message && (
                  <p
                    id="login-password-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.password.message}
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
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Register
              </Link>
            </p>
          </CardContent>
        </Card>
        </section>
      </div>
    </main>
  );
}
