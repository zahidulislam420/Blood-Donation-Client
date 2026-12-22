"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, LoaderCircle, Send } from "lucide-react";
import { useRouter } from "next/navigation";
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
import { Textarea } from "@/components/ui/textarea";
import { authenticatedRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

function getTodayDate(): string {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getApiErrorMessage(error: unknown): string {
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

  return error instanceof Error
    ? error.message
    : "Unable to create the donation request. Please try again.";
}

export default function CreateDonationRequestPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const today = getTodayDate();
  const isBlocked = session?.user.status === "blocked";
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

  async function onSubmit(values: DonationRequestFormValues) {
    if (isBlocked) {
      return;
    }

    try {
      await authenticatedRequest({
        method: "POST",
        url: "/api/donation-requests",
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

      reset();
      toast.success("Donation request created successfully.");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl">
      <Card className="border border-border bg-card shadow-sm">
        <CardHeader className="border-b border-border px-5 py-5 sm:px-7">
          <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
            Create Donation Request
          </CardTitle>
          <CardDescription className="text-sm leading-6">
            Share the details of the patient and when blood is needed.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 py-5 sm:px-7 sm:py-7">
          {isBlocked && (
            <div
              className="mb-6 flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/10 p-4 text-sm font-medium text-primary"
              role="alert"
            >
              <AlertCircle
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0"
              />
              <p>
                Your account is blocked. You cannot create donation requests.
              </p>
            </div>
          )}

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
                  value={session?.user.name ?? ""}
                  readOnly
                  aria-readonly="true"
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="requester-email">Requester email</Label>
                <Input
                  id="requester-email"
                  type="email"
                  value={session?.user.email ?? ""}
                  readOnly
                  aria-readonly="true"
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="recipient-name">Recipient name</Label>
                <Input
                  id="recipient-name"
                  placeholder="Patient's full name"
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
                  disabled={isSubmitting || isBlocked}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hospital-name">Hospital name</Label>
                <Input
                  id="hospital-name"
                  placeholder="Dhaka Medical College Hospital"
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
                  placeholder="Zahir Raihan Rd, Dhaka"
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
                      disabled={isSubmitting || isBlocked}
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
                  placeholder="Explain in detail why blood is needed..."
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

            <div className="flex justify-end border-t border-border pt-5">
              <Button
                type="submit"
                className="w-full sm:w-auto"
                disabled={isSubmitting || isBlocked}
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="animate-spin" />
                    Requesting...
                  </>
                ) : (
                  <>
                    <Send aria-hidden="true" />
                    Request
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
