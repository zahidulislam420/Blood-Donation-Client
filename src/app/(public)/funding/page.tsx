"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Banknote,
  ChevronLeft,
  ChevronRight,
  HandHeart,
  LoaderCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { authenticatedRequest } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { SectionWave } from "@/components/shared/SectionWave";

const PAGE_SIZE = 10;
const QUICK_AMOUNTS = [100, 500, 1000, 2000];
const amountSchema = z
  .number()
  .min(10, "The minimum fund amount is BDT 10.")
  .max(100000, "The maximum fund amount is BDT 100,000.");

const fundingFormSchema = z.object({ amount: amountSchema });
type FundingFormValues = z.infer<typeof fundingFormSchema>;

interface FundingEntry {
  name: string;
  amount: number;
  fundingDate: string;
}

interface FundingPageData {
  data: FundingEntry[];
  total: number;
  page: number;
  limit: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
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
    throw new Error(`The server returned invalid funding pagination ${key}.`);
  }

  return parsed;
}

function parseFundingEntry(value: unknown, index: number): FundingEntry {
  if (!isRecord(value)) {
    throw new Error(`The server returned an invalid funding entry at row ${index + 1}.`);
  }

  const user = isRecord(value.user)
    ? value.user
    : isRecord(value.donor)
      ? value.donor
      : {};
  const name = value.userName ?? value.donorName ?? value.name ?? user.name;
  const rawAmount = value.amount ?? value.fundAmount;
  const amount =
    typeof rawAmount === "number"
      ? rawAmount
      : typeof rawAmount === "string" && rawAmount.trim()
        ? Number(rawAmount)
        : Number.NaN;
  const rawDate = value.fundingDate ?? value.createdAt ?? value.date;

  if (typeof name !== "string" || !name.trim()) {
    throw new Error(`The server returned an invalid funding entry at row ${index + 1}.`);
  }
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`The server returned an invalid funding amount at row ${index + 1}.`);
  }
  if (
    (typeof rawDate !== "string" && typeof rawDate !== "number") ||
    !Number.isFinite(new Date(rawDate).getTime())
  ) {
    throw new Error(`The server returned an invalid funding date at row ${index + 1}.`);
  }

  return { name: name.trim(), amount, fundingDate: String(rawDate) };
}

function parseFundingPage(payload: unknown): FundingPageData {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The server returned an invalid funding list.");
  }

  return {
    data: payload.data.map(parseFundingEntry),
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
    : "Unable to complete your request. Please try again.";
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

function FundingTableSkeleton() {
  return (
    <Table className="min-w-[640px]">
      <TableHeader>
        <TableRow>
          {["#", "Name", "Fund amount", "Funding date"].map((heading) => (
            <TableHead key={heading}>{heading}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: PAGE_SIZE }, (_, index) => (
          <TableRow key={index}>
            <TableCell><Skeleton className="h-4 w-8" /></TableCell>
            <TableCell><Skeleton className="h-4 w-36" /></TableCell>
            <TableCell><Skeleton className="h-4 w-20" /></TableCell>
            <TableCell><Skeleton className="h-4 w-32" /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function formatFundingDate(value: string): string {
  return new Intl.DateTimeFormat("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function FundingPage() {
  const router = useRouter();
  const {
    data: session,
    isPending,
    error: sessionError,
    refetch: refetchSession,
  } = authClient.useSession();
  const [page, setPage] = useState(1);
  const [reloadVersion, setReloadVersion] = useState(0);
  const [pageData, setPageData] = useState<FundingPageData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const paymentResultHandled = useRef(false);
  const userIsBlocked = session?.user?.status === "blocked";
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FundingFormValues>({
    resolver: zodResolver(fundingFormSchema),
    defaultValues: { amount: 500 },
  });

  useEffect(() => {
    if (isPending || sessionError || session) {
      return;
    }

    router.replace("/login?redirect=/funding");
  }, [isPending, router, session, sessionError]);

  useEffect(() => {
    if (paymentResultHandled.current) {
      return;
    }
    paymentResultHandled.current = true;

    const paymentResult = new URLSearchParams(window.location.search).get(
      "payment",
    );
    if (paymentResult === "success") {
      toast.success("Thank you! Your fund was received.");
      router.replace("/funding");
    } else if (paymentResult === "failed") {
      toast.error("Payment failed. Please try again.");
      router.replace("/funding");
    } else if (paymentResult === "canceled") {
      toast.info("Payment canceled.");
      router.replace("/funding");
    }

  }, [router]);

  useEffect(() => {
    if (isPending || sessionError || !session) {
      return;
    }

    let isActive = true;
    let willRefetchAtLastPage = false;

    async function loadFunding() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: "/api/funding",
          params: { page, limit: PAGE_SIZE },
        });
        const result = parseFundingPage(response.data);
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

    void loadFunding();
    return () => {
      isActive = false;
    };
  }, [isPending, page, reloadVersion, session, sessionError]);

  async function onSubmit(values: FundingFormValues) {
    if (userIsBlocked) {
      return;
    }

    try {
      const response = await authenticatedRequest<unknown>({
        method: "POST",
        url: "/api/funding/checkout",
        data: { amount: values.amount },
      });
      const checkoutUrl =
        isRecord(response.data) && typeof response.data.url === "string"
          ? response.data.url
          : null;

      if (!checkoutUrl) {
        throw new Error("The server did not provide a payment URL.");
      }

      window.location.assign(checkoutUrl);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  }

  function retryLoading() {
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

  if (sessionError) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <Card className="w-full max-w-lg border border-border bg-card shadow-sm">
          <CardContent
            className="flex flex-col items-center gap-4 py-10 text-center"
            role="alert"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <p className="text-sm leading-6 text-muted-foreground">
              We couldn&apos;t verify your session. Check your connection and try
              again.
            </p>
            <Button
              type="button"
              onClick={() => void refetchSession()}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isPending || !session) {
    return (
      <div
        className="flex-1 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8"
        role="status"
        aria-label="Checking your session"
      >
        <div className="mx-auto max-w-7xl space-y-6">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-[32rem] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <section className="wave-section bg-hero px-4 pb-7 pt-6 sm:px-6 sm:pb-9 sm:pt-8 lg:px-8">
        <div className="bg-crimson relative isolate mx-auto flex w-full max-w-7xl flex-col gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-red-950 px-6 py-8 shadow-lg shadow-slate-900/10 sm:flex-row sm:items-center sm:justify-between sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-20 -z-10 size-64 rounded-full border-[28px] border-primary/10 sm:-right-4 sm:size-80"
          />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-300">
              Give back
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Funding
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Your support helps our organization continue its lifesaving work
              in the community.
            </p>
          </div>
          <div className="shrink-0">
            <Button
              type="button"
              size="lg"
              className="w-full sm:w-auto"
              disabled={userIsBlocked}
              onClick={() => setIsDialogOpen(true)}
            >
              <HandHeart aria-hidden="true" />
              Give Fund
            </Button>
            {userIsBlocked && (
              <p className="mt-2 text-xs text-red-200">
                Blocked users cannot give funds.
              </p>
            )}
          </div>
        </div>
        <SectionWave tone="cream" />
      </section>

      <section className="bg-cream mx-auto w-full max-w-7xl space-y-5 px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Community funds
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Contributions that help keep our work moving.
            </p>
          </div>
          {!isLoading && !loadError && (
            <p className="shrink-0 text-sm text-muted-foreground" aria-live="polite">
              {total} {total === 1 ? "fund" : "funds"}
            </p>
          )}
        </div>

        <Card className="border border-border bg-card shadow-sm">
          <CardContent className="p-0">
            {isLoading ? (
              <div
                className="overflow-x-auto"
                role="status"
                aria-label="Loading funding"
              >
                <FundingTableSkeleton />
              </div>
            ) : loadError ? (
              <div className="flex flex-col items-center gap-4 px-5 py-12 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <AlertCircle aria-hidden="true" className="size-6" />
                </span>
                <div className="space-y-1">
                  <h2 className="font-semibold text-foreground">
                    We couldn&apos;t load the funding list
                  </h2>
                  <p className="max-w-lg text-sm text-muted-foreground" role="alert">
                    {loadError}
                  </p>
                </div>
                <Button type="button" variant="outline" onClick={retryLoading}>
                  Try again
                </Button>
              </div>
            ) : pageData && pageData.data.length > 0 ? (
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-20">#</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Fund amount</TableHead>
                    <TableHead>Funding date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageData.data.map((funding, index) => (
                    <TableRow key={`${funding.fundingDate}-${index}`}>
                      <TableCell className="text-muted-foreground">
                        {(page - 1) * limit + index + 1}
                      </TableCell>
                      <TableCell className="font-medium text-foreground">
                        {funding.name}
                      </TableCell>
                      <TableCell className="font-semibold text-foreground">
                        ৳{new Intl.NumberFormat("en-US").format(funding.amount)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatFundingDate(funding.fundingDate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center gap-3 px-5 py-14 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Banknote aria-hidden="true" className="size-7" />
                </span>
                <h2 className="text-lg font-semibold text-foreground">
                  No funds yet. Be the first to give!
                </h2>
              </div>
            )}
          </CardContent>
        </Card>

        {!loadError && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {isLoading
                ? "Loading results..."
                : `Showing ${firstItem}–${lastItem} of ${total}`}
            </p>
            <nav
              aria-label="Funding pages"
              className="flex flex-wrap items-center justify-center gap-1 sm:justify-end"
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoading || page <= 1}
                onClick={() => changePage(page - 1, totalPages)}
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
              >
                Next
                <ChevronRight aria-hidden="true" />
              </Button>
            </nav>
          </div>
        )}
      </section>

      <Dialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          if (!isSubmitting) {
            setIsDialogOpen(open);
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Give a fund</DialogTitle>
            <DialogDescription>
              Choose an amount to support our organization. Payments are
              processed securely in Bangladeshi taka.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="funding-amount">Amount (BDT)</Label>
              <div className="relative">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground"
                >
                  ৳
                </span>
                <Input
                  id="funding-amount"
                  type="number"
                  min={10}
                  max={100000}
                  step={1}
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.amount)}
                  className="h-10 pl-8"
                  {...register("amount", { valueAsNumber: true })}
                />
              </div>
              {errors.amount ? (
                <p className="text-sm text-destructive" role="alert">
                  {errors.amount.message}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Enter an amount between BDT 10 and BDT 100,000.
                </p>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-foreground">
                Quick amounts
              </p>
              <div className="grid grid-cols-4 gap-2">
                {QUICK_AMOUNTS.map((amount) => (
                  <Button
                    key={amount}
                    type="button"
                    variant="outline"
                    className="px-2"
                    onClick={() =>
                      setValue("amount", amount, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  >
                    ৳{amount}
                  </Button>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || userIsBlocked}
              >
                {isSubmitting && (
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                  />
                )}
                Pay Now
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
