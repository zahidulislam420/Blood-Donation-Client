"use client";

import Link from "next/link";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Droplets,
  Eye,
  MapPin,
} from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { SectionWave } from "@/components/shared/SectionWave";

const PAGE_SIZE = 9;

interface PublicDonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  donationDate: string;
  donationTime: string;
  bloodGroup: string;
}

interface PublicRequestPageData {
  requests: PublicDonationRequest[];
  total: number;
  page: number;
  limit: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  record: Record<string, unknown>,
  key: string,
  requestIndex: number,
): string {
  const value = record[key];
  if (typeof value !== "string" || !value) {
    throw new Error(
      `The server returned an invalid donation request at row ${requestIndex + 1}.`,
    );
  }
  return value;
}

function parseDonationRequest(
  value: unknown,
  index: number,
): PublicDonationRequest {
  if (!isRecord(value)) {
    throw new Error(
      `The server returned an invalid donation request at row ${index + 1}.`,
    );
  }

  const id = value.id ?? value._id;
  if ((typeof id !== "string" && typeof id !== "number") || !String(id)) {
    throw new Error(
      `The server returned an invalid donation request at row ${index + 1}.`,
    );
  }

  return {
    id: String(id),
    recipientName: requiredString(value, "recipientName", index),
    recipientDistrict: requiredString(value, "recipientDistrict", index),
    recipientUpazila: requiredString(value, "recipientUpazila", index),
    donationDate: requiredString(value, "donationDate", index),
    donationTime: requiredString(value, "donationTime", index),
    bloodGroup: requiredString(value, "bloodGroup", index),
  };
}

function readNonNegativeInteger(
  value: unknown,
  key: string,
  minimum: number,
): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN;

  if (!Number.isInteger(parsed) || parsed < minimum) {
    throw new Error(
      `The server returned invalid donation request pagination ${key}.`,
    );
  }

  return parsed;
}

function parsePublicRequestPage(payload: unknown): PublicRequestPageData {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The server returned an invalid donation request list.");
  }

  return {
    requests: payload.data.map(parseDonationRequest),
    total: readNonNegativeInteger(payload.total, "total", 0),
    page: readNonNegativeInteger(payload.page, "page", 1),
    limit: readNonNegativeInteger(payload.limit, "limit", 1),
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

  if (
    error instanceof Error &&
    (!isRecord(error) || error.isAxiosError !== true)
  ) {
    return error.message;
  }

  return "We couldn’t load the donation requests. Please try again.";
}

function getPageItems(
  totalPages: number,
  currentPage: number,
): Array<number | "start-gap" | "end-gap"> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  const items: Array<number | "start-gap" | "end-gap"> = [1];

  if (start > 2) {
    items.push("start-gap");
  }
  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    items.push(pageNumber);
  }
  if (end < totalPages - 1) {
    items.push("end-gap");
  }
  items.push(totalPages);
  return items;
}

function RequestCard({ request }: { request: PublicDonationRequest }) {
  return (
    <>
      <Card className="card-ticket-default-layout flex h-full min-h-80 flex-col border border-border bg-card p-5 shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-lg font-semibold leading-6 text-foreground">
            {request.recipientName}
          </h2>
          <Badge
            variant="outline"
            className="h-auto min-h-8 shrink-0 border-primary/25 bg-primary/10 px-3 py-1 text-base font-bold text-primary"
          >
            {request.bloodGroup}
          </Badge>
        </div>
        <div className="mt-5 flex items-start gap-3 text-sm text-muted-foreground">
          <MapPin
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          <p>
            <span className="font-medium text-foreground">
              {request.recipientDistrict}
            </span>
            <span>, {request.recipientUpazila}</span>
          </p>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-background p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <CalendarDays aria-hidden="true" className="size-4 text-primary" />
              Donation date
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {request.donationDate}
            </p>
          </div>
          <div className="rounded-lg bg-background p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Clock3 aria-hidden="true" className="size-4 text-primary" />
              Donation time
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {request.donationTime}
            </p>
          </div>
        </div>
        <Link
          href={`/donation-requests/${encodeURIComponent(request.id)}`}
          className={`${buttonVariants({ variant: "default" })} mt-auto w-full motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]`}
        >
          <Eye aria-hidden="true" />
          View
        </Link>
      </Card>
      <Card className="card-ticket-light-layout hidden card-ticket h-full min-h-80">
      <div className="ticket-blood">
        <span className="ticket-blood-group">{request.bloodGroup}</span>
      </div>
      <div aria-hidden="true" className="ticket-divider" />
      <div className="ticket-details">
        <h2 className="text-lg font-semibold leading-6 text-foreground">
          {request.recipientName}
        </h2>
        <div className="mt-4 flex items-start gap-3 text-sm text-muted-foreground">
          <MapPin
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-primary"
          />
          <p>
            <span className="font-medium text-foreground">
              {request.recipientDistrict}
            </span>
            <span>, {request.recipientUpazila}</span>
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3">
          <div className="rounded-lg bg-background p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <CalendarDays aria-hidden="true" className="size-4 text-primary" />
              Donation date
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {request.donationDate}
            </p>
          </div>
          <div className="rounded-lg bg-background p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <Clock3 aria-hidden="true" className="size-4 text-primary" />
              Donation time
            </div>
            <p className="mt-2 text-sm font-semibold text-foreground">
              {request.donationTime}
            </p>
          </div>
        </div>

        <Link
          href={`/donation-requests/${encodeURIComponent(request.id)}`}
          className={`${buttonVariants({ variant: "default" })} ticket-view mt-5 motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]`}
        >
          <Eye aria-hidden="true" />
          View
        </Link>
      </div>
      </Card>
    </>
  );
}

function RequestCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="flex min-h-80 flex-col border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex justify-between gap-4">
        <Skeleton className="h-6 w-40 max-w-full" />
        <Skeleton className="h-8 w-14 rounded-full" />
      </div>
      <Skeleton className="mt-6 h-4 w-48 max-w-full" />
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-3 rounded-lg bg-background p-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
        <div className="space-y-3 rounded-lg bg-background p-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-28" />
        </div>
      </div>
      <Skeleton className="mt-auto h-9 w-full rounded-lg" />
    </Card>
  );
}

export default function PublicDonationRequestsPage() {
  const [page, setPage] = useState(1);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [pageData, setPageData] = useState<PublicRequestPageData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    let willRefetchAtLastPage = false;

    async function loadRequests() {
      try {
        const response = await api.get<unknown>(
          "/api/donation-requests/public",
          { params: { page, limit: PAGE_SIZE } },
        );
        const result = parsePublicRequestPage(response.data);
        const totalPages = Math.max(1, Math.ceil(result.total / result.limit));

        if (!isActive) {
          return;
        }
        if (page > totalPages) {
          willRefetchAtLastPage = true;
          setIsLoading(true);
          setPage(totalPages);
          return;
        }

        setPageData(result);
        setLoadError(null);
      } catch (error) {
        if (isActive) {
          setPageData(null);
          setLoadError(getApiErrorMessage(error));
        }
      } finally {
        if (isActive && !willRefetchAtLastPage) {
          setIsLoading(false);
        }
      }
    }

    void loadRequests();
    return () => {
      isActive = false;
    };
  }, [page, reloadVersion]);

  function retryLoading() {
    setPageData(null);
    setLoadError(null);
    setIsLoading(true);
    setReloadVersion((version) => version + 1);
  }

  function changePage(nextPage: number, totalPages: number) {
    if (
      isLoading ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPageData(null);
    setLoadError(null);
    setIsLoading(true);
    setPage(nextPage);
  }

  const total = pageData?.total ?? 0;
  const limit = pageData?.limit ?? PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pageItems = getPageItems(totalPages, page);
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);

  return (
    <div className="flex-1">
      <section className="wave-section bg-hero px-4 pb-7 pt-6 sm:px-6 sm:pb-9 sm:pt-8 lg:px-8">
        <div className="bg-crimson relative isolate mx-auto w-full max-w-7xl overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-red-950 px-6 py-8 shadow-lg shadow-slate-900/10 sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-20 -z-10 size-64 rounded-full border-[28px] border-primary/10 sm:-right-4 sm:size-80"
          />
          <FadeIn>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-300">
              Community requests
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Blood Donation Requests
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Browse current requests and find a way to help someone in your
              community.
            </p>
          </FadeIn>
        </div>
        <SectionWave tone="tint" />
      </section>

      <section className="bg-tint mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-foreground sm:text-xl">
            Pending requests
          </h2>
          {!isLoading && !loadError && (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {total} {total === 1 ? "request" : "requests"}
            </p>
          )}
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
            role="status"
            aria-label="Loading donation requests"
          >
            {Array.from({ length: PAGE_SIZE }, (_, index) => (
              <RequestCardSkeleton key={index} />
            ))}
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/25 bg-card px-5 py-12 text-center shadow-sm">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <h2 className="font-semibold text-foreground">
                We couldn&apos;t load donation requests
              </h2>
              <p className="max-w-lg text-sm text-muted-foreground" role="alert">
                {loadError}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={retryLoading}
              className="motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]"
            >
              Try again
            </Button>
          </div>
        ) : pageData && pageData.requests.length > 0 ? (
          <Stagger className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pageData.requests.map((request) => (
              <StaggerItem key={request.id} className="h-full">
                <RequestCard request={request} />
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-5 py-14 text-center shadow-sm">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Droplets aria-hidden="true" className="size-7" />
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              No pending donation requests right now
            </h2>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Check back later to see new requests from your community.
            </p>
          </div>
        )}

        {!loadError && totalPages > 1 && (
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {isLoading
                ? "Loading results..."
                : `Showing ${firstItem}–${lastItem} of ${total}`}
            </p>
            <nav
              aria-label="Donation request pages"
              className="flex flex-wrap items-center justify-center gap-1 sm:justify-end"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoading || page <= 1}
                onClick={() => changePage(page - 1, totalPages)}
                className="motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]"
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </Button>
              {pageItems.map((item) =>
                typeof item === "number" ? (
                  <Button
                    key={item}
                    type="button"
                    variant={item === page ? "default" : "outline"}
                    size="icon"
                    aria-label={`Go to page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                    disabled={isLoading}
                    onClick={() => changePage(item, totalPages)}
                    className="motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]"
                  >
                    {item}
                  </Button>
                ) : (
                  <span
                    key={item}
                    aria-hidden="true"
                    className="px-1 text-sm text-muted-foreground"
                  >
                    ...
                  </span>
                ),
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoading || page >= totalPages}
                onClick={() => changePage(page + 1, totalPages)}
                className="motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]"
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
