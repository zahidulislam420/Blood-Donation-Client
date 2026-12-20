"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, LoaderCircle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useController, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { authenticatedRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const donationRequestSchema = z.object({
  recipientName: z.string().trim().min(1, "Recipient name is required."),
  recipientDistrict: z.string().min(1, "Select a district."),
  recipientUpazila: z.string().min(1, "Select an upazila."),
  hospitalName: z.string().trim().min(1, "Hospital name is required."),
  fullAddress: z.string().trim().min(1, "Full address is required."),
  bloodGroup: z.string().min(1, "Select a blood group."),
  donationDate: z
    .string()
    .min(1, "Donation date is required.")
    .refine((date) => date >= getTodayDate(), {
      message: "Donation date cannot be in the past.",
    }),
  donationTime: z.string().min(1, "Donation time is required."),
  requestMessage: z
    .string()
    .trim()
    .min(10, "Request message must be at least 10 characters."),
});

type DonationRequestFormValues = z.infer<typeof donationRequestSchema>;

interface DonationRequestDetails extends DonationRequestFormValues {
  requesterName: string;
  requesterEmail: string;
}

interface FieldErrorProps {
  id: string;
  message?: string;
}

interface RequestLoadState {
  id: string;
  state: "loading" | "ready" | "notFound" | "error";
  message?: string;
  request?: DonationRequestDetails;
}

function getTodayDate(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isRecord(error) && isRecord(error.response)) {
    const responseData = error.response.data;
    if (
      isRecord(responseData) &&
      typeof responseData.message === "string" &&
      responseData.message
    ) {
      return responseData.message;
    }
  }

  return error instanceof Error ? error.message : fallback;
}

function isNotFoundOrForbidden(error: unknown): boolean {
  if (!isRecord(error) || !isRecord(error.response)) {
    return false;
  }

  return error.response.status === 403 || error.response.status === 404;
}

function getRequestRecord(payload: unknown): Record<string, unknown> | null {
  let current = payload;

  for (let depth = 0; depth < 4; depth += 1) {
    if (!isRecord(current)) {
      return null;
    }

    const record = current;
    const wrapperKey = ["data", "request", "donationRequest"].find((key) =>
      Object.hasOwn(record, key),
    );

    if (!wrapperKey) {
      return current;
    }

    current = record[wrapperKey];
  }

  return isRecord(current) ? current : null;
}

function requiredString(
  request: Record<string, unknown>,
  key: string,
): string {
  const value = request[key];
  if (typeof value !== "string" || !value) {
    throw new Error("The server returned incomplete donation request details.");
  }
  return value;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

function parseDonationRequest(
  payload: unknown,
  fallbackRequester: { name: string; email: string },
): DonationRequestDetails | null {
  const request = getRequestRecord(payload);
  if (!request) {
    return null;
  }

  const requester = isRecord(request.requester)
    ? request.requester
    : isRecord(request.createdBy)
      ? request.createdBy
      : isRecord(request.user)
        ? request.user
        : {};
  const donationDate = requiredString(request, "donationDate");
  const donationTime = requiredString(request, "donationTime");
  const rawDonationDate = /^\d{4}-\d{2}-\d{2}/.exec(donationDate)?.[0];
  const rawDonationTime = /^\d{2}:\d{2}/.exec(donationTime)?.[0];

  return {
    requesterName:
      optionalString(request.requesterName) ??
      optionalString(requester.name) ??
      fallbackRequester.name,
    requesterEmail:
      optionalString(request.requesterEmail) ??
      optionalString(requester.email) ??
      fallbackRequester.email,
    recipientName: requiredString(request, "recipientName"),
    recipientDistrict: requiredString(request, "recipientDistrict"),
    recipientUpazila: requiredString(request, "recipientUpazila"),
    hospitalName: requiredString(request, "hospitalName"),
    fullAddress: requiredString(request, "fullAddress"),
    bloodGroup: requiredString(request, "bloodGroup"),
    donationDate: rawDonationDate ?? donationDate,
    donationTime: rawDonationTime ?? donationTime,
    requestMessage: requiredString(request, "requestMessage"),
  };
}

function getFormValues(
  request: DonationRequestDetails,
): DonationRequestFormValues {
  return {
    recipientName: request.recipientName,
    recipientDistrict: request.recipientDistrict,
    recipientUpazila: request.recipientUpazila,
    hospitalName: request.hospitalName,
    fullAddress: request.fullAddress,
    bloodGroup: request.bloodGroup,
    donationDate: request.donationDate,
    donationTime: request.donationTime,
    requestMessage: request.requestMessage,
  };
}

function RequestFormSkeleton() {
  return (
    <section className="mx-auto w-full max-w-5xl" role="status">
      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <Skeleton className="h-7 w-64 max-w-full" />
          <Skeleton className="mt-2 h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent className="px-5 py-5 sm:px-7 sm:py-7">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {Array.from({ length: 10 }, (_, index) => (
              <div
                key={index}
                className={index === 9 ? "space-y-2 md:col-span-2" : "space-y-2"}
              >
                <Skeleton className="h-4 w-28" />
                <Skeleton className={index === 9 ? "h-28 w-full" : "h-9 w-full"} />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

export default function EditDonationRequestPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [retryVersion, setRetryVersion] = useState(0);
  const [loadState, setLoadState] = useState<RequestLoadState>({
    id: "",
    state: "loading",
  });
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DonationRequestFormValues>({
    resolver: zodResolver(donationRequestSchema),
    defaultValues: {
      recipientName: "",
      recipientDistrict: "",
      recipientUpazila: "",
      hospitalName: "",
      fullAddress: "",
      bloodGroup: "",
      donationDate: "",
      donationTime: "",
      requestMessage: "",
    },
  });
  const { field: districtField } = useController({
    control,
    name: "recipientDistrict",
  });
  const { field: upazilaField } = useController({
    control,
    name: "recipientUpazila",
  });

  useEffect(() => {
    let isActive = true;

    async function loadRequest() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: `/api/donation-requests/${encodeURIComponent(id)}`,
        });
        const request = parseDonationRequest(response.data, {
          name: user?.name ?? "",
          email: user?.email ?? "",
        });

        if (!isActive) {
          return;
        }
        if (!request) {
          setLoadState({ id, state: "notFound" });
          return;
        }

        reset(getFormValues(request));
        setLoadState({ id, state: "ready", request });
      } catch (error) {
        if (isActive) {
          setLoadState(
            isNotFoundOrForbidden(error)
              ? { id, state: "notFound" }
              : {
                  id,
                  state: "error",
                  message: getApiErrorMessage(
                    error,
                    "Unable to load this donation request.",
                  ),
                },
          );
        }
      }
    }

    if (id) {
      void loadRequest();
    }

    return () => {
      isActive = false;
    };
  }, [id, reset, retryVersion, user?.email, user?.name]);

  const isLoading =
    Boolean(id) && (loadState.id !== id || loadState.state === "loading");
  const loadedRequest =
    loadState.id === id ? loadState.request : undefined;
  const today = getTodayDate();

  async function onSubmit(values: DonationRequestFormValues) {
    try {
      await authenticatedRequest({
        method: "PATCH",
        url: `/api/donation-requests/${encodeURIComponent(id)}`,
        data: {
          recipientName: values.recipientName,
          recipientDistrict: values.recipientDistrict,
          recipientUpazila: values.recipientUpazila,
          hospitalName: values.hospitalName,
          fullAddress: values.fullAddress,
          bloodGroup: values.bloodGroup,
          donationDate: values.donationDate,
          donationTime: values.donationTime,
          requestMessage: values.requestMessage,
        },
      });

      toast.success("Donation request updated successfully.");
      router.push(
        user?.role === "admin"
          ? "/dashboard/all-blood-donation-request"
          : "/dashboard/my-donation-requests",
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Unable to update the donation request. Please try again.",
        ),
      );
    }
  }

  if (isLoading) {
    return <RequestFormSkeleton />;
  }

  if (!id || loadState.state === "notFound" || loadState.state === "error") {
    const notFound = !id || loadState.state === "notFound";

    return (
      <section className="mx-auto w-full max-w-3xl">
        <Card className="border border-slate-200 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-slate-900">
                {notFound
                  ? "Donation request unavailable"
                  : "We couldn't load this donation request"}
              </h1>
              <p className="max-w-lg text-sm leading-6 text-slate-600" role="alert">
                {notFound
                  ? "This request could not be found or you do not have permission to edit it."
                  : loadState.message}
              </p>
            </div>
            <div className="flex w-full flex-col-reverse gap-3 sm:w-auto sm:flex-row">
              {!notFound && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setLoadState({ id, state: "loading" });
                    setRetryVersion((version) => version + 1);
                  }}
                >
                  Try again
                </Button>
              )}
              <Button type="button" onClick={() => router.back()}>
                <ArrowLeft aria-hidden="true" />
                Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl">
      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">
            Edit Donation Request
          </CardTitle>
          <CardDescription className="text-sm leading-6">
            Update the details for this blood donation request.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 py-5 sm:px-7 sm:py-7">
          <form
            className="space-y-7"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="requester-name">Requester name</Label>
                <Input
                  id="requester-name"
                  value={loadedRequest?.requesterName ?? user?.name ?? ""}
                  readOnly
                  aria-readonly="true"
                  className="bg-slate-50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requester-email">Requester email</Label>
                <Input
                  id="requester-email"
                  type="email"
                  value={loadedRequest?.requesterEmail ?? user?.email ?? ""}
                  readOnly
                  aria-readonly="true"
                  className="bg-slate-50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipient-name">Recipient name</Label>
                <Input
                  id="recipient-name"
                  aria-invalid={Boolean(errors.recipientName)}
                  aria-describedby={
                    errors.recipientName ? "recipient-name-error" : undefined
                  }
                  {...register("recipientName")}
                />
                <FieldError
                  id="recipient-name-error"
                  message={errors.recipientName?.message}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <DistrictUpazilaSelect
                  district={districtField.value}
                  upazila={upazilaField.value}
                  onDistrictChange={districtField.onChange}
                  onUpazilaChange={upazilaField.onChange}
                  districtError={errors.recipientDistrict?.message}
                  upazilaError={errors.recipientUpazila?.message}
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hospital-name">Hospital name</Label>
                <Input
                  id="hospital-name"
                  aria-invalid={Boolean(errors.hospitalName)}
                  aria-describedby={
                    errors.hospitalName ? "hospital-name-error" : undefined
                  }
                  {...register("hospitalName")}
                />
                <FieldError
                  id="hospital-name-error"
                  message={errors.hospitalName?.message}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="full-address">Full address line</Label>
                <Input
                  id="full-address"
                  aria-invalid={Boolean(errors.fullAddress)}
                  aria-describedby={
                    errors.fullAddress ? "full-address-error" : undefined
                  }
                  {...register("fullAddress")}
                />
                <FieldError
                  id="full-address-error"
                  message={errors.fullAddress?.message}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="blood-group">Blood group</Label>
                <Controller
                  control={control}
                  name="bloodGroup"
                  render={({ field }) => (
                    <BloodGroupSelect
                      id="blood-group"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isSubmitting}
                    />
                  )}
                />
                <FieldError
                  id="blood-group-error"
                  message={errors.bloodGroup?.message}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="donation-date">Donation date</Label>
                <Input
                  id="donation-date"
                  type="date"
                  min={today}
                  aria-invalid={Boolean(errors.donationDate)}
                  aria-describedby={
                    errors.donationDate ? "donation-date-error" : undefined
                  }
                  {...register("donationDate")}
                />
                <FieldError
                  id="donation-date-error"
                  message={errors.donationDate?.message}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="donation-time">Donation time</Label>
                <Input
                  id="donation-time"
                  type="time"
                  aria-invalid={Boolean(errors.donationTime)}
                  aria-describedby={
                    errors.donationTime ? "donation-time-error" : undefined
                  }
                  {...register("donationTime")}
                />
                <FieldError
                  id="donation-time-error"
                  message={errors.donationTime?.message}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="request-message">Request message</Label>
                <Textarea
                  id="request-message"
                  rows={5}
                  aria-invalid={Boolean(errors.requestMessage)}
                  aria-describedby={
                    errors.requestMessage ? "request-message-error" : undefined
                  }
                  {...register("requestMessage")}
                />
                <FieldError
                  id="request-message-error"
                  message={errors.requestMessage?.message}
                />
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto"
                disabled={isSubmitting}
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="w-full sm:w-auto"
                disabled={isSubmitting}
              >
                {isSubmitting && (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                )}
                {isSubmitting
                  ? "Updating..."
                  : "Update Donation Request"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
