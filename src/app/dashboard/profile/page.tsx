"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Controller, useController, useForm } from "react-hook-form";
import { z } from "zod";
import {
  AlertCircle,
  LoaderCircle,
  Pencil,
  RotateCcw,
  Save,
  Upload,
  UserRound,
} from "lucide-react";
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
import { authenticatedRequest } from "@/lib/api";

const profileSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  bloodGroup: z.string().min(1, "Select a blood group."),
  district: z.string().min(1, "Select a district."),
  upazila: z.string().min(1, "Select an upazila."),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface Profile {
  name: string;
  email: string;
  role: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseProfile(payload: unknown): Profile {
  let user: Record<string, unknown> | null = isRecord(payload)
    ? payload
    : null;

  for (let depth = 0; depth < 2 && user; depth += 1) {
    if (isRecord(user.user)) {
      user = user.user;
    } else if (isRecord(user.data)) {
      user = user.data;
    } else {
      break;
    }
  }

  if (
    !user ||
    typeof user.name !== "string" ||
    typeof user.email !== "string" ||
    typeof user.role !== "string"
  ) {
    throw new Error("The server returned incomplete profile information.");
  }

  return {
    name: user.name,
    email: user.email,
    role: user.role,
    avatar:
      (typeof user.avatar === "string" && user.avatar) ||
      (typeof user.image === "string" && user.image) ||
      "",
    bloodGroup: typeof user.bloodGroup === "string" ? user.bloodGroup : "",
    district: typeof user.district === "string" ? user.district : "",
    upazila: typeof user.upazila === "string" ? user.upazila : "",
  };
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isRecord(error) && isRecord(error.response)) {
    const responseData = error.response.data;
    if (isRecord(responseData) && typeof responseData.message === "string") {
      return responseData.message;
    }
  }

  return error instanceof Error ? error.message : fallback;
}

function getFormValues(profile: Profile): ProfileFormValues {
  return {
    name: profile.name,
    bloodGroup: profile.bloodGroup,
    district: profile.district,
    upazila: profile.upazila,
  };
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "U"
  );
}

function ProfileSkeleton() {
  return (
    <section
      className="mx-auto w-full max-w-3xl space-y-6"
      aria-busy="true"
      aria-label="Loading profile"
    >
      <div className="space-y-2">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted" />
      </div>
      <Card className="border border-border bg-card shadow-sm">
        <CardHeader className="flex flex-row items-center gap-4">
          <div className="size-20 animate-pulse rounded-full bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-36 animate-pulse rounded bg-muted" />
            <div className="h-4 w-48 animate-pulse rounded bg-muted" />
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="space-y-2">
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
                <div className="h-9 animate-pulse rounded-lg bg-muted" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function getImgBBErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload) || !("error" in payload)) {
    return undefined;
  }

  const { error } = payload;
  if (typeof error === "string") {
    return error;
  }
  if (isRecord(error) && typeof error.message === "string") {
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

  if (
    !response.ok ||
    !isRecord(payload) ||
    payload.success !== true ||
    !isRecord(payload.data) ||
    typeof payload.data.url !== "string"
  ) {
    throw new Error(
      getImgBBErrorMessage(payload) ?? "Avatar upload failed. Please try again.",
    );
  }

  return payload.data.url;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarInputKey, setAvatarInputKey] = useState(0);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      bloodGroup: "",
      district: "",
      upazila: "",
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

  const fetchProfile = useCallback(async () => {
    const response = await authenticatedRequest<unknown>({
      method: "GET",
      url: "/api/users/me",
    });
    return parseProfile(response.data);
  }, []);

  useEffect(() => {
    let isActive = true;

    fetchProfile()
      .then((loadedProfile) => {
        if (!isActive) {
          return;
        }
        setProfile(loadedProfile);
        reset(getFormValues(loadedProfile));
      })
      .catch((error: unknown) => {
        if (isActive) {
          setLoadError(
            getApiErrorMessage(
              error,
              "Unable to load your profile. Please try again.",
            ),
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [fetchProfile, reset]);

  useEffect(
    () => () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview);
      }
    },
    [avatarPreview],
  );

  function clearAvatarSelection() {
    setSelectedAvatar(null);
    setAvatarPreview(null);
    setAvatarInputKey((key) => key + 1);
  }

  async function retryLoadingProfile() {
    setIsLoading(true);
    setLoadError(null);
    try {
      const loadedProfile = await fetchProfile();
      setProfile(loadedProfile);
      reset(getFormValues(loadedProfile));
    } catch (error) {
      setLoadError(
        getApiErrorMessage(
          error,
          "Unable to load your profile. Please try again.",
        ),
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleCancel() {
    if (profile) {
      reset(getFormValues(profile));
    }
    clearAvatarSelection();
    setIsEditing(false);
  }

  async function onSubmit(values: ProfileFormValues) {
    if (!profile) {
      return;
    }

    try {
      const avatar = selectedAvatar
        ? await uploadAvatar(selectedAvatar)
        : profile.avatar;
      const updatedValues = {
        name: values.name.trim(),
        avatar,
        bloodGroup: values.bloodGroup,
        district: values.district,
        upazila: values.upazila,
      };

      await authenticatedRequest({
        method: "PATCH",
        url: "/api/users/me",
        data: updatedValues,
      });

      const updatedProfile = { ...profile, ...updatedValues };
      setProfile(updatedProfile);
      reset(getFormValues(updatedProfile));
      clearAvatarSelection();
      setIsEditing(false);
      toast.success("Your profile has been updated.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to update your profile. Please try again."),
      );
    }
  }

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (!profile) {
    return (
      <section className="mx-auto w-full max-w-3xl">
        <Card className="border border-border bg-card shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-foreground">
                We couldn&apos;t load your profile
              </h1>
              <p className="text-sm text-muted-foreground" role="alert">
                {loadError ?? "Please try again."}
              </p>
            </div>
            <Button type="button" onClick={() => void retryLoadingProfile()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  const visibleAvatar = avatarPreview || profile.avatar;

  return (
    <section className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Account
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Your profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          View and manage the details associated with your account.
        </p>
      </div>

      <Card className="border border-border bg-card shadow-sm">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-2xl font-bold text-primary ring-4 ring-primary/20">
              {visibleAvatar ? (
                <Image
                  src={visibleAvatar}
                  alt={`${profile.name}'s profile photo`}
                  fill
                  sizes="80px"
                  unoptimized
                  className="object-cover"
                />
              ) : (
                getInitials(profile.name)
              )}
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-xl font-semibold text-foreground">
                {profile.name}
              </CardTitle>
              <CardDescription className="mt-1 truncate">
                {profile.email}
              </CardDescription>
            </div>
          </div>
          {!isEditing ? (
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setIsEditing(true)}
            >
              <Pencil aria-hidden="true" />
              Edit
            </Button>
          ) : null}
        </CardHeader>

        <CardContent>
          {isEditing && (
            <div className="mb-5 space-y-2">
              <Label htmlFor="profile-avatar">Profile photo</Label>
              <div className="flex flex-col gap-3 rounded-lg border border-dashed border-border p-4 sm:flex-row sm:items-center">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Upload aria-hidden="true" className="size-5" />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <Input
                    key={avatarInputKey}
                    id="profile-avatar"
                    type="file"
                    accept="image/*"
                    disabled={isSubmitting}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      setSelectedAvatar(file);
                      setAvatarPreview(
                        file ? URL.createObjectURL(file) : null,
                      );
                    }}
                  />
                  <p className="text-xs text-muted-foreground">
                    Choose an image to update your profile photo.
                  </p>
                </div>
              </div>
            </div>
          )}

          <form
            className="space-y-5"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  autoComplete="name"
                  placeholder="Your full name"
                  disabled={!isEditing || isSubmitting}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "profile-name-error" : undefined
                  }
                  {...register("name")}
                />
                {errors.name && (
                  <p
                    id="profile-name-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-email">Email address</Label>
                <Input
                  id="profile-email"
                  type="email"
                  autoComplete="email"
                  disabled
                  value={profile.email}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-blood-group">Blood group</Label>
                <Controller
                  control={control}
                  name="bloodGroup"
                  render={({ field }) => (
                    <BloodGroupSelect
                      id="profile-blood-group"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={!isEditing || isSubmitting}
                    />
                  )}
                />
                {errors.bloodGroup && (
                  <p
                    id="profile-blood-group-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.bloodGroup.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-role">Role</Label>
                <div
                  id="profile-role"
                  className="flex h-9 items-center"
                  aria-label={`Role: ${profile.role}`}
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold capitalize text-primary ring-1 ring-inset ring-primary/20">
                    <UserRound aria-hidden="true" className="size-4" />
                    {profile.role}
                  </span>
                </div>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <DistrictUpazilaSelect
                  district={districtField.value}
                  upazila={upazilaField.value}
                  onDistrictChange={districtField.onChange}
                  onUpazilaChange={upazilaField.onChange}
                  districtError={errors.district?.message}
                  upazilaError={errors.upazila?.message}
                  disabled={!isEditing || isSubmitting}
                />
              </div>
            </div>

            {isEditing && (
              <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmitting}
                  onClick={handleCancel}
                >
                  <RotateCcw aria-hidden="true" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="w-full sm:w-auto"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <LoaderCircle
                        aria-hidden="true"
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save aria-hidden="true" />
                      Save
                    </>
                  )}
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
