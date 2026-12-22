"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Banknote, Droplet, UsersRound } from "lucide-react";
import { authenticatedRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/dashboard/StatCard";

interface DashboardStats {
  totalUsers: number;
  totalFunding: number;
  totalRequests: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readNonNegativeNumber(value: unknown): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN;

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error("The server returned invalid dashboard statistics.");
  }

  return parsed;
}

function parseDashboardStats(payload: unknown): DashboardStats {
  let current = payload;

  for (let depth = 0; depth < 3; depth += 1) {
    if (!isRecord(current)) {
      break;
    }

    if (
      "totalUsers" in current &&
      "totalFunding" in current &&
      "totalRequests" in current
    ) {
      return {
        totalUsers: readNonNegativeNumber(current.totalUsers),
        totalFunding: readNonNegativeNumber(current.totalFunding),
        totalRequests: readNonNegativeNumber(current.totalRequests),
      };
    }

    current = isRecord(current.data)
      ? current.data
      : isRecord(current.stats)
        ? current.stats
        : null;
  }

  throw new Error("The server returned invalid dashboard statistics.");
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
    : "Unable to load dashboard statistics. Please try again.";
}

function StatsSkeletons() {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      role="status"
      aria-label="Loading dashboard statistics"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="flex min-h-44 flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <Skeleton className="size-12 rounded-xl" />
          <div className="space-y-3">
            <Skeleton className="h-9 w-36 max-w-full" />
            <Skeleton className="h-5 w-48 max-w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function AdminStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadStats() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: "/api/stats",
        });
        const nextStats = parseDashboardStats(response.data);

        if (isActive) {
          setStats(nextStats);
          setLoadError(null);
        }
      } catch (error) {
        if (isActive) {
          setStats(null);
          setLoadError(getApiErrorMessage(error));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadStats();
    return () => {
      isActive = false;
    };
  }, [reloadVersion]);

  function retryLoading() {
    setLoadError(null);
    setIsLoading(true);
    setReloadVersion((version) => version + 1);
  }

  if (isLoading) {
    return <StatsSkeletons />;
  }

  if (loadError || !stats) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-primary/25 bg-card px-5 py-10 text-center shadow-sm">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <AlertCircle aria-hidden="true" className="size-6" />
        </span>
        <p className="max-w-xl text-sm text-muted-foreground" role="alert">
          {loadError ?? "Unable to load dashboard statistics. Please try again."}
        </p>
        <Button type="button" variant="outline" onClick={retryLoading}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <section
      aria-label="Dashboard statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      <StatCard
        icon={UsersRound}
        title="Total Donors"
        value={stats.totalUsers}
      />
      <StatCard
        icon={Banknote}
        title="Total Funding"
        value={stats.totalFunding}
        prefix="৳"
      />
      <StatCard
        icon={Droplet}
        title="Total Blood Donation Requests"
        value={stats.totalRequests}
      />
    </section>
  );
}
