"use client";

import Link from "next/link";
import { AlertCircle, CalendarDays, MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { SectionWave } from "@/components/shared/SectionWave";

interface PublicDonationRequest {
  id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  donationDate: string;
  bloodGroup: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseRequests(payload: unknown): PublicDonationRequest[] {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The public donation request list was invalid.");
  }

  return payload.data.slice(0, 3).map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`The public donation request at row ${index + 1} was invalid.`);
    }

    const id = item.id ?? item._id;
    const recipientName = item.recipientName;
    const recipientDistrict = item.recipientDistrict;
    const recipientUpazila = item.recipientUpazila;
    const donationDate = item.donationDate;
    const bloodGroup = item.bloodGroup;

    if (
      (typeof id !== "string" && typeof id !== "number") ||
      typeof recipientName !== "string" ||
      !recipientName ||
      typeof recipientDistrict !== "string" ||
      !recipientDistrict ||
      typeof recipientUpazila !== "string" ||
      !recipientUpazila ||
      typeof donationDate !== "string" ||
      !donationDate ||
      typeof bloodGroup !== "string" ||
      !bloodGroup
    ) {
      throw new Error(`The public donation request at row ${index + 1} was invalid.`);
    }

    return {
      id: String(id),
      recipientName,
      recipientDistrict,
      recipientUpazila,
      donationDate,
      bloodGroup,
    };
  });
}

export function RecentRequests() {
  const [requests, setRequests] = useState<PublicDonationRequest[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    void api
      .get<unknown>("/api/donation-requests/public", {
        params: { page: 1, limit: 3 },
        signal: controller.signal,
      })
      .then(({ data }) => {
        setRequests(parseRequests(data));
        setLoadError(null);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setRequests([]);
          setLoadError("We couldn’t load recent requests. Please try again.");
        }
      });

    return () => controller.abort();
  }, [reloadVersion]);

  function retryLoading() {
    setRequests(null);
    setLoadError(null);
    setReloadVersion((version) => version + 1);
  }

  return (
    <section className="wave-section gradient-divider bg-cream px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Respond when it matters
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Recent blood requests
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            See where your help can make a difference today.
          </p>
        </FadeIn>

        {requests?.length ? (
          <div className="mt-7 flex justify-center sm:justify-end">
            <Link
              href="/donation-requests"
              className="text-sm font-semibold text-primary underline-offset-4 transition-colors hover:text-primary hover:underline"
            >
              View all requests
            </Link>
          </div>
        ) : null}

        {requests === null ? (
          <div
            className="mt-7 grid grid-cols-1 items-stretch gap-4 md:grid-cols-3"
            role="status"
            aria-label="Loading recent blood requests"
          >
            {Array.from({ length: 3 }, (_, index) => (
              <Card
                key={index}
                className="flex min-h-44 items-center gap-4 border border-border bg-card p-5 shadow-sm sm:p-6"
              >
                <Skeleton className="size-16 shrink-0 rounded-full" />
                <div className="min-w-0 flex-1 space-y-3">
                  <Skeleton className="h-5 w-36 max-w-full" />
                  <Skeleton className="h-4 w-48 max-w-full" />
                  <Skeleton className="h-4 w-32 max-w-full" />
                </div>
              </Card>
            ))}
          </div>
        ) : loadError ? (
          <div
            className="mt-7 flex flex-col items-center gap-4 rounded-2xl border border-border bg-card px-5 py-10 text-center shadow-sm"
            role="alert"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <p className="max-w-lg text-sm text-muted-foreground">{loadError}</p>
            <Button type="button" variant="outline" onClick={retryLoading}>
              Try again
            </Button>
          </div>
        ) : requests.length === 0 ? (
          <div className="mt-7 rounded-2xl border border-border bg-card px-5 py-10 text-center shadow-sm">
            <h3 className="font-semibold text-foreground">
              No recent requests
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              New community blood requests will appear here.
            </p>
          </div>
        ) : (
          <Stagger className="mt-4 grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
            {requests.map((request) => (
              <StaggerItem key={request.id} className="h-full">
                <Card className="card-ticket h-full min-h-44">
                  <div className="ticket-blood">
                    <span className="ticket-blood-group">{request.bloodGroup}</span>
                  </div>
                  <div aria-hidden="true" className="ticket-divider" />
                  <div className="ticket-details">
                    <h3 className="text-lg font-semibold leading-6 text-foreground">
                      {request.recipientName}
                    </h3>
                    <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-primary"
                      />
                      <span>
                        {request.recipientDistrict}, {request.recipientUpazila}
                      </span>
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <CalendarDays
                        aria-hidden="true"
                        className="size-4 shrink-0 text-primary"
                      />
                      {request.donationDate}
                    </p>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
      <SectionWave tone="tint" />
    </section>
  );
}
