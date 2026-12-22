"use client";

import { AlertCircle, ChevronLeft, ChevronRight, Droplets } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import DonationRequestTable, {
  type DonationRequest,
  isDonationRequestStatus,
} from "@/components/dashboard/DonationRequestTable";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

const PAGE_SIZE = 10;

const statusFilterSchema = z.enum([
  "all",
  "pending",
  "inprogress",
  "done",
  "canceled",
]);

type StatusFilter = z.infer<typeof statusFilterSchema>;

interface DonationRequestPageData {
  requests: DonationRequest[];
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

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

function parseDonationRequest(
  value: unknown,
  index: number,
): DonationRequest {
  if (!isRecord(value)) {
    throw new Error(
      `The server returned an invalid donation request at row ${index + 1}.`,
    );
  }

  const id = value.id ?? value._id;
  const status = value.status;
  if (
    (typeof id !== "string" && typeof id !== "number") ||
    !isDonationRequestStatus(status)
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
  const requester = isRecord(value.requester)
    ? value.requester
    : isRecord(value.requesterInfo)
      ? value.requesterInfo
      : {};

  return {
    id: String(id),
    recipientName: requiredString(value, "recipientName", index),
    recipientDistrict: requiredString(value, "recipientDistrict", index),
    recipientUpazila: requiredString(value, "recipientUpazila", index),
    donationDate: requiredString(value, "donationDate", index),
    donationTime: requiredString(value, "donationTime", index),
    bloodGroup: requiredString(value, "bloodGroup", index),
    status,
    donorName: optionalString(value.donorName) ?? optionalString(donor.name),
    donorEmail:
      optionalString(value.donorEmail) ?? optionalString(donor.email),
    requesterName:
      optionalString(value.requesterName) ?? optionalString(requester.name),
    requesterEmail:
      optionalString(value.requesterEmail) ?? optionalString(requester.email),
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

function parseDonationRequestPage(payload: unknown): DonationRequestPageData {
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

  return error instanceof Error
    ? error.message
    : "Unable to load donation requests.";
}

function DonationRequestsSkeleton() {
  return (
    <div role="status" aria-label="Loading donation requests">
      <Table className="min-w-[1250px]">
        <TableHeader>
          <TableRow>
            {Array.from({ length: 9 }, (_, index) => (
              <TableHead key={index}>
                <Skeleton className="h-4 w-20" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 6 }, (_, row) => (
            <TableRow key={row}>
              {Array.from({ length: 9 }, (_, column) => (
                <TableCell key={column}>
                  <Skeleton
                    className={`h-4 ${
                      column === 0 || column === 1 || column === 7
                        ? "w-32"
                        : "w-20"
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

export default function AllBloodDonationRequestsPage() {
  const { data: session } = authClient.useSession();
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [pageData, setPageData] = useState<DonationRequestPageData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    async function loadRequests() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: "/api/donation-requests",
          params: {
            page,
            limit: PAGE_SIZE,
            ...(status === "all" ? {} : { status }),
          },
        });
        const result = parseDonationRequestPage(response.data);
        const totalPages = Math.max(1, Math.ceil(result.total / result.limit));

        if (!isActive) {
          return;
        }
        if (page > totalPages) {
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
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadRequests();
    return () => {
      isActive = false;
    };
  }, [page, reloadVersion, status]);

  const onChanged = useCallback(() => {
    setLoadError(null);
    setIsLoading(true);
    setReloadVersion((version) => version + 1);
  }, []);

  function handleStatusChange(value: string | null) {
    const parsedStatus = statusFilterSchema.safeParse(value);
    if (!parsedStatus.success || parsedStatus.data === status) {
      return;
    }

    setPage(1);
    setPageData(null);
    setLoadError(null);
    setIsLoading(true);
    setStatus(parsedStatus.data);
  }

  function changePage(nextPage: number) {
    if (
      !pageData ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    setPageData(null);
    setPage(nextPage);
  }

  const total = pageData?.total ?? 0;
  const limit = pageData?.limit ?? PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pageItems = getPageItems(totalPages, page);
  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastItem = Math.min(page * limit, total);
  const role = session?.user.role;

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Donations
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            All Blood Donation Requests
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Review and manage blood donation requests across the community.
          </p>
        </div>

        <div className="w-full space-y-2 sm:w-56">
          <Label htmlFor="all-requests-status-filter">Filter by status</Label>
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger
              id="all-requests-status-filter"
              className="w-full"
            >
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="inprogress">In progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
              <SelectItem value="canceled">Canceled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="border border-border bg-card shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Donation requests
          </CardTitle>
          <CardDescription>
            {isLoading
              ? "Loading donation requests..."
              : `${total} ${total === 1 ? "request" : "requests"} found`}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <DonationRequestsSkeleton />
          ) : loadError ? (
            <div className="flex flex-col items-center gap-4 px-5 py-12 text-center">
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
              <Button type="button" variant="outline" onClick={onChanged}>
                Try again
              </Button>
            </div>
          ) : pageData && pageData.requests.length > 0 ? (
            <DonationRequestTable
              requests={pageData.requests}
              onChanged={onChanged}
              canEdit={role === "admin"}
              canDelete={role === "admin"}
              canChangeStatus={role === "admin" || role === "volunteer"}
              showRequester
            />
          ) : (
            <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Droplets aria-hidden="true" className="size-7" />
              </span>
              <h2 className="text-lg font-semibold text-foreground">
                No donation requests found
              </h2>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
            disabled={isLoading || page <= 1 || Boolean(loadError)}
            onClick={() => changePage(page - 1)}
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
                disabled={isLoading || Boolean(loadError)}
                onClick={() => changePage(item)}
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
            disabled={isLoading || page >= totalPages || Boolean(loadError)}
            onClick={() => changePage(page + 1)}
          >
            Next
            <ChevronRight aria-hidden="true" />
          </Button>
        </nav>
      </div>
    </section>
  );
}
