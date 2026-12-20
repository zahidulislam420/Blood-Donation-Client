"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Clock3,
  Droplet,
  HandHeart,
  Hospital,
  LoaderCircle,
  Mail,
  MapPin,
  MessageSquareText,
  UserRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { authenticatedRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { LucideIcon } from "lucide-react";

type DonationRequestStatus =
  | "pending"
  | "inprogress"
  | "done"
  | "canceled";

interface DonationRequestDetails {
  requesterName: string | null;
  requesterEmail: string | null;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddress: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: DonationRequestStatus;
  donorName: string | null;
  donorEmail: string | null;
}

type RequestLoadState =
  | { id: string; version: number; state: "loading" }
  | {
      id: string;
      version: number;
      state: "ready";
      request: DonationRequestDetails;
    }
  | { id: string; version: number; state: "notFound"; message: string }
  | { id: string; version: number; state: "error"; message: string };

const STATUS_STYLES: Record<DonationRequestStatus, string> = {
  pending: "border-yellow-200 bg-yellow-50 text-yellow-800",
  inprogress: "border-blue-200 bg-blue-50 text-blue-800",
  done: "border-green-200 bg-green-50 text-green-800",
  canceled: "border-red-200 bg-red-50 text-red-800",
};

const STATUS_LABELS: Record<DonationRequestStatus, string> = {
  pending: "Pending",
  inprogress: "In progress",
  done: "Done",
  canceled: "Canceled",
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDonationRequestStatus(
  value: unknown,
): value is DonationRequestStatus {
  return (
    value === "pending" ||
    value === "inprogress" ||
    value === "done" ||
    value === "canceled"
  );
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
): DonationRequestDetails | null {
  const request = getRequestRecord(payload);
  if (!request) {
    return null;
  }

  const status = request.status;
  if (!isDonationRequestStatus(status)) {
    throw new Error("The server returned an invalid donation request status.");
  }

  const requester = isRecord(request.requester)
    ? request.requester
    : isRecord(request.createdBy)
      ? request.createdBy
      : isRecord(request.user)
        ? request.user
        : {};
  const donor = isRecord(request.donor)
    ? request.donor
    : isRecord(request.donorInfo)
      ? request.donorInfo
      : {};
  const donationDate = requiredString(request, "donationDate");
  const donationTime = requiredString(request, "donationTime");

  return {
    requesterName:
      optionalString(request.requesterName) ?? optionalString(requester.name),
    requesterEmail:
      optionalString(request.requesterEmail) ?? optionalString(requester.email),
    recipientName: requiredString(request, "recipientName"),
    recipientDistrict: requiredString(request, "recipientDistrict"),
    recipientUpazila: requiredString(request, "recipientUpazila"),
    hospitalName: requiredString(request, "hospitalName"),
    fullAddress: requiredString(request, "fullAddress"),
    bloodGroup: requiredString(request, "bloodGroup"),
    donationDate: /^\d{4}-\d{2}-\d{2}/.exec(donationDate)?.[0] ?? donationDate,
    donationTime: /^\d{2}:\d{2}/.exec(donationTime)?.[0] ?? donationTime,
    requestMessage: requiredString(request, "requestMessage"),
    status,
    donorName:
      optionalString(request.donorName) ?? optionalString(donor.name),
    donorEmail:
      optionalString(request.donorEmail) ?? optionalString(donor.email),
  };
}

function getApiErrorMessage(error: unknown): string {
  if (isRecord(error) && isRecord(error.response)) {
    const responseData = error.response.data;
    if (isRecord(responseData)) {
      if (typeof responseData.message === "string" && responseData.message) {
        return responseData.message;
      }
      if (typeof responseData.error === "string" && responseData.error) {
        return responseData.error;
      }
    }
  }

  return error instanceof Error
    ? error.message
    : "Unable to load this donation request. Please try again.";
}

function isNotFoundError(error: unknown): boolean {
  return (
    isRecord(error) &&
    isRecord(error.response) &&
    (error.response.status === 403 || error.response.status === 404)
  );
}

function RequestDetailsSkeleton() {
  return (
    <section
      className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8"
      role="status"
      aria-label="Loading donation request details"
    >
      <Skeleton className="h-9 w-40 rounded-lg" />
      <div>
        <Skeleton className="h-4 w-36" />
        <Skeleton className="mt-2 h-8 w-72 max-w-full" />
      </div>
      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <Skeleton className="h-6 w-52" />
          <Skeleton className="mt-2 h-4 w-72 max-w-full" />
        </CardHeader>
        <CardContent className="px-5 py-5 sm:px-7 sm:py-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {Array.from({ length: 10 }, (_, index) => (
              <div key={index} className="space-y-3 rounded-xl bg-slate-50 p-4">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-5 w-44 max-w-full" />
              </div>
            ))}
            <Skeleton className="h-24 w-full rounded-xl sm:col-span-2" />
          </div>
        </CardContent>
      </Card>
      <Skeleton className="h-11 w-36 rounded-lg" />
    </section>
  );
}

function DetailItem({
  icon: Icon,
  label,
  value,
  className = "",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-slate-50/70 p-4 ${className}`}>
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Icon aria-hidden="true" className="size-4 text-red-600" />
        {label}
      </div>
      <p className="mt-2 break-words text-sm font-medium leading-6 text-slate-900">
        {value || "—"}
      </p>
    </div>
  );
}

export default function DonationRequestDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [reloadVersion, setReloadVersion] = useState(0);
  const [loadState, setLoadState] = useState<RequestLoadState>({
    id: "",
    version: -1,
    state: "loading",
  });
  const [isDonateDialogOpen, setIsDonateDialogOpen] = useState(false);
  const [isDonating, setIsDonating] = useState(false);

  useEffect(() => {
    if (isPending || session) {
      return;
    }

    const returnPath = `/donation-requests/${encodeURIComponent(id)}`;
    router.replace(`/login?redirect=${encodeURIComponent(returnPath)}`);
  }, [id, isPending, router, session]);

  useEffect(() => {
    if (isPending || !session || !id) {
      return;
    }

    let isActive = true;

    async function loadRequest() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: `/api/donation-requests/${encodeURIComponent(id)}`,
        });
        const request = parseDonationRequest(response.data);

        if (!isActive) {
          return;
        }

        setLoadState(
          request
            ? { id, version: reloadVersion, state: "ready", request }
            : {
                id,
                version: reloadVersion,
                state: "notFound",
                message: "This donation request could not be found.",
              },
        );
      } catch (error) {
        if (isActive) {
          setLoadState(
            isNotFoundError(error)
              ? {
                  id,
                  version: reloadVersion,
                  state: "notFound",
                  message:
                    "This donation request could not be found or is no longer available.",
                }
              : {
                  id,
                  version: reloadVersion,
                  state: "error",
                  message: getApiErrorMessage(error),
                },
          );
        }
      }
    }

    void loadRequest();
    return () => {
      isActive = false;
    };
  }, [id, isPending, reloadVersion, session]);

  if (
    isPending ||
    !session ||
    loadState.id !== id ||
    loadState.version !== reloadVersion ||
    loadState.state === "loading"
  ) {
    return <RequestDetailsSkeleton />;
  }

  if (loadState.state !== "ready") {
    return (
      <section className="mx-auto flex w-full max-w-3xl flex-1 items-center px-4 py-10 sm:px-6 lg:px-8">
        <Card className="w-full border border-slate-200 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 px-5 py-10 text-center sm:px-8">
            <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <h1 className="text-xl font-semibold text-slate-900">
                {loadState.state === "notFound"
                  ? "Donation request unavailable"
                  : "We couldn’t load this donation request"}
              </h1>
              <p className="max-w-lg text-sm leading-6 text-slate-600" role="alert">
                {loadState.message}
              </p>
            </div>
            <Link
              href="/donation-requests"
              className={buttonVariants({ variant: "outline" })}
            >
              <ArrowLeft aria-hidden="true" />
              Back to requests
            </Link>
          </CardContent>
        </Card>
      </section>
    );
  }

  const request = loadState.request;
  const userEmail = session.user.email.trim().toLowerCase();
  const requesterEmail = request.requesterEmail?.trim().toLowerCase();
  const isRequester = Boolean(
    requesterEmail && userEmail && requesterEmail === userEmail,
  );
  const isBlocked = session.user.status === "blocked";
  const showDonorInformation =
    request.status !== "pending" &&
    Boolean(request.donorName || request.donorEmail);

  async function confirmDonation() {
    if (
      request.status !== "pending" ||
      isRequester ||
      isBlocked ||
      isDonating
    ) {
      return;
    }

    setIsDonating(true);
    try {
      await authenticatedRequest({
        method: "POST",
        url: `/api/donation-requests/${encodeURIComponent(id)}/donate`,
      });
      toast.success("You are now listed as a donor for this request.");
      setIsDonateDialogOpen(false);
      setReloadVersion((version) => version + 1);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error) ||
          "Unable to confirm your donation. Please try again.",
      );
    } finally {
      setIsDonating(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <Link
        href="/donation-requests"
        className={buttonVariants({
          variant: "outline",
          className: "w-fit",
        })}
      >
        <ArrowLeft aria-hidden="true" />
        Back to requests
      </Link>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Community request
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Donation Request Details
        </h1>
      </div>

      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardHeader className="border-b border-slate-100 px-5 py-5 sm:px-7">
          <CardTitle className="text-xl font-semibold text-slate-900">
            Request information
          </CardTitle>
          <CardDescription>
            Review the details and reach out if you can help.
          </CardDescription>
        </CardHeader>
        <CardContent className="px-5 py-5 sm:px-7 sm:py-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DetailItem
              icon={UserRound}
              label="Requester name"
              value={request.requesterName ?? ""}
            />
            <DetailItem
              icon={Mail}
              label="Requester email"
              value={request.requesterEmail ?? ""}
            />
            <DetailItem
              icon={UserRound}
              label="Recipient name"
              value={request.recipientName}
            />
            <DetailItem
              icon={MapPin}
              label="Recipient location"
              value={`${request.recipientDistrict}, ${request.recipientUpazila}`}
            />
            <DetailItem
              icon={Hospital}
              label="Hospital"
              value={request.hospitalName}
            />
            <DetailItem
              icon={MapPin}
              label="Full address"
              value={request.fullAddress}
            />
            <div className="rounded-xl border border-red-100 bg-red-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-red-700">
                <Droplet aria-hidden="true" className="size-4" />
                Blood group
              </div>
              <Badge
                variant="outline"
                className="mt-2 h-auto min-h-8 border-red-200 bg-white px-3 py-1 text-base font-bold text-red-700"
              >
                {request.bloodGroup}
              </Badge>
            </div>
            <DetailItem
              icon={CalendarDays}
              label="Donation date"
              value={request.donationDate}
            />
            <DetailItem
              icon={Clock3}
              label="Donation time"
              value={request.donationTime}
            />
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <Activity aria-hidden="true" className="size-4 text-red-600" />
                Status
              </div>
              <Badge
                variant="outline"
                className={`mt-2 ${STATUS_STYLES[request.status]}`}
              >
                {STATUS_LABELS[request.status]}
              </Badge>
            </div>
            <DetailItem
              icon={MessageSquareText}
              label="Request message"
              value={request.requestMessage}
              className="sm:col-span-2"
            />
            {showDonorInformation && (
              <>
                <DetailItem
                  icon={HandHeart}
                  label="Donor name"
                  value={request.donorName ?? ""}
                />
                <DetailItem
                  icon={Mail}
                  label="Donor email"
                  value={request.donorEmail ?? ""}
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border border-slate-200 bg-white shadow-sm">
        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <h2 className="font-semibold text-slate-900">Can you help?</h2>
            {isRequester && (
              <p className="text-sm text-slate-600">
                This is your own request.
              </p>
            )}
            {request.status !== "pending" && (
              <p className="text-sm text-slate-600">
                {request.status === "inprogress"
                  ? "This request has already been taken."
                  : "This request is closed."}
              </p>
            )}
            {request.status === "pending" && !isRequester && isBlocked && (
              <p className="text-sm text-red-700" role="status">
                Blocked users cannot donate.
              </p>
            )}
          </div>

          {request.status === "pending" && !isRequester && (
            <>
              <Button
                type="button"
                size="lg"
                disabled={isBlocked}
                onClick={() => setIsDonateDialogOpen(true)}
                className="w-full sm:w-auto"
              >
                <HandHeart aria-hidden="true" />
                Donate
              </Button>

              <Dialog
                open={isDonateDialogOpen}
                onOpenChange={(open) => {
                  if (!isDonating) {
                    setIsDonateDialogOpen(open);
                  }
                }}
              >
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Confirm your donation</DialogTitle>
                    <DialogDescription>
                      Your contact information will be shared with the
                      requester.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="donor-name">Donor name</Label>
                      <Input
                        id="donor-name"
                        value={session.user.name}
                        readOnly
                        aria-readonly="true"
                        className="bg-slate-50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="donor-email">Donor email</Label>
                      <Input
                        id="donor-email"
                        type="email"
                        value={session.user.email}
                        readOnly
                        aria-readonly="true"
                        className="bg-slate-50"
                      />
                    </div>
                    <p className="text-sm leading-6 text-slate-600">
                      Please confirm that you are available to donate for this
                      request.
                    </p>
                  </div>
                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isDonating}
                      onClick={() => setIsDonateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      disabled={isDonating}
                      onClick={() => void confirmDonation()}
                    >
                      {isDonating ? (
                        <>
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 animate-spin"
                          />
                          Confirming...
                        </>
                      ) : (
                        "Confirm Donation"
                      )}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
