"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useController, useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, HeartHandshake, LoaderCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { BloodGroupSelect } from "@/components/shared/BloodGroupSelect";
import { DistrictUpazilaSelect } from "@/components/shared/DistrictUpazilaSelect";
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

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required."),
    email: z.string().trim().email("Enter a valid email address."),
    avatar: z.custom<File>(
      (value): value is File =>
        typeof File !== "undefined" &&
        value instanceof File &&
        value.type.startsWith("image/"),
      { message: "Please choose an image file." },
    ),
    bloodGroup: z.string().min(1, "Select a blood group."),
    district: z.string().min(1, "Select a district."),
    upazila: z.string().min(1, "Select an upazila."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string().min(1, "Confirm your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

const imgBBResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    url: z.url(),
  }),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

interface FieldErrorProps {
  id: string;
  message?: string;
}

function FieldError({ id, message }: FieldErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}

function getImgBBErrorMessage(payload: unknown): string | undefined {
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("error" in payload)
  ) {
    return undefined;
  }

  const { error } = payload;
  if (typeof error === "string") {
    return error;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return undefined;
}

async function uploadAvatar(file: File): Promise<string> {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_KEY;
  if (!apiKey) {
    throw new Error("Avatar uploads are not configured.");
  }

  const formData = new FormData();
  formData.append("image", file);

  const response = await fetch(
    `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      body: formData,
    },
  );
  const payload: unknown = await response.json();
  const result = imgBBResponseSchema.safeParse(payload);

  if (!response.ok || !result.success) {
    throw new Error(
      getImgBBErrorMessage(payload) ??
        "Avatar upload failed. Please try again.",
    );
  }

  return result.data.data.url;
}

export default function RegisterPage() {
  const router = useRouter();
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarPreviewRef = useRef<string | null>(null);
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      avatar: undefined,
      bloodGroup: "",
      district: "",
      upazila: "",
      password: "",
      confirmPassword: "",
    },
  });
  const { field: districtField } = useController({
    control,
    name: "district",
  });
  const { field: upazilaField } = useController({
    control,
    name: "upazila",
  });

  useEffect(
    () => () => {
      if (avatarPreviewRef.current) {
        URL.revokeObjectURL(avatarPreviewRef.current);
      }
    },
    [],
  );

  async function onSubmit(values: RegisterFormValues) {
    try {
      const avatarUrl = await uploadAvatar(values.avatar);
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
        image: avatarUrl,
        avatar: avatarUrl,
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
      });

      if (error) {
        toast.error(error.message || "Unable to create your account.");
        return;
      }

      toast.success("Your donor account has been created.");
      router.push("/login");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to create your account. Please try again.",
      );
    }
  }

  return (
    <main className="auth-page-shell bg-hero flex flex-1 items-center justify-center bg-background px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid w-full max-w-7xl overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-slate-900/10 lg:grid-cols-[0.8fr_1.2fr]">
        <AuthVisualPanel />
        <section className="mx-auto flex w-full max-w-2xl flex-col justify-center px-5 py-8 sm:px-8 lg:max-w-none lg:px-10 lg:py-12">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <HeartHandshake aria-hidden="true" className="size-7" />
          </div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Blood Donation
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Join the donor community
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Create your account and help connect patients with the blood they
            need.
          </p>
        </div>

        <Card className="card-premium border border-border bg-card shadow-xl shadow-slate-900/5">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-foreground">
              Create your account
            </CardTitle>
            <CardDescription>
              Enter your details to register as a blood donor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              className="space-y-5"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="register-name">Full name</Label>
                  <Input
                    id="register-name"
                    autoComplete="name"
                    placeholder="Your full name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name ? "register-name-error" : undefined
                    }
                    {...register("name")}
                  />
                  <FieldError
                    id="register-name-error"
                    message={errors.name?.message}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-email">Email address</Label>
                  <Input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "register-email-error" : undefined
                    }
                    {...register("email")}
                  />
                  <FieldError
                    id="register-email-error"
                    message={errors.email?.message}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="register-avatar">Profile photo</Label>
                  <div className="flex flex-col gap-4 rounded-lg border border-dashed border-border p-4 sm:flex-row sm:items-center">
                    <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary">
                      {avatarPreview ? (
                        <Image
                          src={avatarPreview}
                          alt="Selected profile preview"
                          width={64}
                          height={64}
                          unoptimized
                          className="size-16 object-cover"
                        />
                      ) : (
                        <Upload aria-hidden="true" className="size-6" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <Controller
                        control={control}
                        name="avatar"
                        render={({ field }) => (
                          <Input
                            id="register-avatar"
                            name={field.name}
                            ref={field.ref}
                            type="file"
                            accept="image/*"
                            disabled={isSubmitting}
                            aria-invalid={Boolean(errors.avatar)}
                            aria-describedby={
                              errors.avatar
                                ? "register-avatar-error"
                                : undefined
                            }
                            onBlur={field.onBlur}
                            onChange={(event) => {
                              const file = event.target.files?.[0];
                              if (avatarPreviewRef.current) {
                                URL.revokeObjectURL(avatarPreviewRef.current);
                              }
                              const preview = file
                                ? URL.createObjectURL(file)
                                : null;
                              avatarPreviewRef.current = preview;
                              setAvatarPreview(preview);
                              field.onChange(file);
                            }}
                          />
                        )}
                      />
                      <p className="text-xs text-muted-foreground">
                        Choose an image to use as your donor profile photo.
                      </p>
                    </div>
                  </div>
                  <FieldError
                    id="register-avatar-error"
                    message={errors.avatar?.message}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-blood-group">Blood group</Label>
                  <Controller
                    control={control}
                    name="bloodGroup"
                    render={({ field }) => (
                      <BloodGroupSelect
                        id="register-blood-group"
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <FieldError
                    id="register-blood-group-error"
                    message={errors.bloodGroup?.message}
                  />
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <DistrictUpazilaSelect
                    district={districtField.value}
                    upazila={upazilaField.value}
                    onDistrictChange={districtField.onChange}
                    onUpazilaChange={upazilaField.onChange}
                    districtError={errors.district?.message}
                    upazilaError={errors.upazila?.message}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <Input
                    id="register-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "register-password-error" : undefined
                    }
                    {...register("password")}
                  />
                  <FieldError
                    id="register-password-error"
                    message={errors.password?.message}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-confirm-password">
                    Confirm password
                  </Label>
                  <Input
                    id="register-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword
                        ? "register-confirm-password-error"
                        : undefined
                    }
                    {...register("confirmPassword")}
                  />
                  <FieldError
                    id="register-confirm-password-error"
                    message={errors.confirmPassword?.message}
                  />
                </div>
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
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Login
              </Link>
            </p>
          </CardContent>
        </Card>
        </section>
      </div>
    </main>
  );
}
