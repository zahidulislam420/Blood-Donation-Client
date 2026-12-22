"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import DonationRequestTable, {
  type DonationRequest,
} from "@/components/dashboard/DonationRequestTable";
import { AdminStats } from "@/components/dashboard/AdminStats";
import { RequestsChart } from "@/components/dashboard/RequestsChart";
import { WelcomeSection } from "@/components/dashboard/WelcomeSection";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authenticatedRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDonationRequestStatus(
  value: unknown,
): value is DonationRequest["status"] {
  return (
    value === "pending" ||
    value === "inprogress" ||
    value === "done" ||
    value === "canceled"
  );
}

function findRequestRows(payload: unknown): unknown[] {
  let current = payload;

  for (let depth = 0; depth < 4; depth += 1) {
    if (Array.isArray(current)) {
      return current;
    }
    if (!isRecord(current)) {
      break;
    }

    for (const key of ["requests", "donationRequests", "items", "results"]) {
      if (Array.isArray(current[key])) {
        return current[key];
      }
    }
    if (Array.isArray(current.data)) {
      return current.data;
    }

    current = isRecord(current.data)
      ? current.data
      : isRecord(current.result)
        ? current.result
        : null;
  }

  throw new Error("The server returned an invalid donation request list.");
}

function requiredRequestString(
  request: Record<string, unknown>,
  key: string,
  index: number,
): string {
  const value = request[key];
  if (typeof value !== "string" || !value) {
    throw new Error(
      `The server returned an invalid donation request at row ${index + 1}.`,
    );
  }
  return value;
}

function parseDonationRequest(value: unknown, index: number): DonationRequest {
  if (!isRecord(value)) {
    throw new Error(
      `The server returned an invalid donation request at row ${index + 1}.`,
    );
  }

  const id = value.id ?? value._id;
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    !isDonationRequestStatus(value.status)
  ) {
    throw new Error(
      `The server returned an invalid donation request at row ${index + 1}.`,
    );
  }

  const donor = isRecord(value.donor)
    ? value.donor
    : isRecord(value.donorInfo)
      ? value.donorInfo
      : {};

  return {
    id: String(id),
    recipientName: requiredRequestString(value, "recipientName", index),
    recipientDistrict: requiredRequestString(value, "recipientDistrict", index),
    recipientUpazila: requiredRequestString(value, "recipientUpazila", index),
    donationDate: requiredRequestString(value, "donationDate", index),
    donationTime: requiredRequestString(value, "donationTime", index),
    bloodGroup: requiredRequestString(value, "bloodGroup", index),
    status: value.status,
    donorName:
      typeof value.donorName === "string"
        ? value.donorName
        : typeof donor.name === "string"
          ? donor.name
          : null,
    donorEmail:
      typeof value.donorEmail === "string"
        ? value.donorEmail
        : typeof donor.email === "string"
          ? donor.email
          : null,
  };
}

function getCreatedAt(value: unknown): number {
  if (!isRecord(value)) {
    return Number.NEGATIVE_INFINITY;
  }

  const createdAt = value.createdAt ?? value.created_at;
  if (typeof createdAt !== "string" && typeof createdAt !== "number") {
    return Number.NEGATIVE_INFINITY;
  }

  const timestamp = new Date(createdAt).getTime();
  return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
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
    : "Unable to load your recent donation requests.";
}

function RecentRequestsSkeleton() {
  return (
    <div role="status" aria-label="Loading recent donation requests">
      <Table className="min-w-[1100px]">
        <TableHeader>
          <TableRow>
            {Array.from({ length: 8 }, (_, index) => (
              <TableHead key={index}>
                <Skeleton className="h-4 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 3 }, (_, row) => (
            <TableRow key={row}>
              {Array.from({ length: 8 }, (_, column) => (
                <TableCell key={column}>
                  <Skeleton
                    className={`h-4 ${
                      column === 0 || column === 6 ? "w-32" : "w-20"
                    }`}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function DonorRecentRequests() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadRequests() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: "/api/donation-requests/mine",
          params: { page: 1, limit: 3 },
        });
        const rows = findRequestRows(response.data);
        const sortedRows = [...rows].sort(
          (first, second) => getCreatedAt(second) - getCreatedAt(first),
        );
        const recentRequests = sortedRows.map(parseDonationRequest);

        if (isActive) {
          setRequests(recentRequests);
          setLoadError(null);
        }
      } catch (error) {
        if (isActive) {
          setRequests([]);
          setLoadError(getApiErrorMessage(error));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadRequests();
    return () => {
      isActive = false;
    };
  }, [reloadVersion]);

  const onChanged = useCallback(() => {
    setLoadError(null);
    setIsLoading(true);
    setReloadVersion((version) => version + 1);
  }, []);

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Recent Donation Requests
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          A quick look at your latest requests.
        </p>
      </div>

      <Card className="border border-border bg-card shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <RecentRequestsSkeleton />
          ) : loadError ? (
            <div className="flex flex-col items-center gap-4 px-5 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <AlertCircle aria-hidden="true" className="size-6" />
              </span>
              <p className="max-w-xl text-sm text-muted-foreground" role="alert">
                {loadError}
              </p>
              <Button type="button" variant="outline" onClick={onChanged}>
                Try again
              </Button>
            </div>
          ) : requests.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <h3 className="font-semibold text-foreground">
                No donation requests yet
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your recent donation requests will appear here.
              </p>
            </div>
          ) : (
            <DonationRequestTable
              requests={requests}
              onChanged={onChanged}
            />
          )}
        </CardContent>
      </Card>

      {!isLoading && !loadError && requests.length > 0 && (
        <div className="flex justify-end">
          <Link
            href="/dashboard/my-donation-requests"
            className={buttonVariants({
              variant: "default",
              className: "w-full sm:w-auto",
            })}
          >
            View my all request
            <ArrowRight aria-hidden="true" />
          </Link>
        </div>
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const isAdminOrVolunteer =
    user?.role === "admin" || user?.role === "volunteer";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <WelcomeSection userName={user?.name || "User"} />
      {isAdminOrVolunteer && (
        <>
          <AdminStats />
          <RequestsChart />
        </>
      )}
      {user?.role === "donor" && <DonorRecentRequests />}
    </div>
  );
}
