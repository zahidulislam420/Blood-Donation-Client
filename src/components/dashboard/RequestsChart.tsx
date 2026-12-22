"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AlertCircle, BarChart3 } from "lucide-react";
import { authenticatedRequest } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

type ChartRange = "daily" | "weekly" | "monthly";

interface RequestChartPoint {
  label: string;
  count: number;
}

const RANGES: Array<{ value: ChartRange; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

const RequestsChartPlot = dynamic(
  () => import("@/components/dashboard/RequestsChartPlot"),
  {
    ssr: false,
    loading: () => <ChartSkeleton />,
  },
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseChartData(payload: unknown): RequestChartPoint[] {
  if (!Array.isArray(payload)) {
    throw new Error("The server returned invalid donation request chart data.");
  }

  return payload.map((point, index) => {
    if (
      !isRecord(point) ||
      typeof point.label !== "string" ||
      typeof point.count !== "number" ||
      !Number.isInteger(point.count) ||
      point.count < 0
    ) {
      throw new Error(
        `The server returned invalid chart data at item ${index + 1}.`,
      );
    }

    return { label: point.label, count: point.count };
  });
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
    : "Unable to load donation request activity. Please try again.";
}

function ChartSkeleton() {
  return (
    <div
      className="flex h-[320px] items-end gap-3 px-3 pb-10 pt-6 sm:gap-5"
      role="status"
      aria-label="Loading donation request chart"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton
          key={index}
          className="w-full"
          style={{ height: `${28 + ((index * 29) % 60)}%` }}
        />
      ))}
    </div>
  );
}

export function RequestsChart() {
  const [range, setRange] = useState<ChartRange>("daily");
  const [data, setData] = useState<RequestChartPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadVersion, setReloadVersion] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadChartData() {
      try {
        const response = await authenticatedRequest<unknown>({
          method: "GET",
          url: "/api/stats/chart",
          params: { range },
        });
        const chartData = parseChartData(response.data);

        if (isActive) {
          setData(chartData);
          setLoadError(null);
        }
      } catch (error) {
        if (isActive) {
          setData([]);
          setLoadError(getApiErrorMessage(error));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadChartData();
    return () => {
      isActive = false;
    };
  }, [range, reloadVersion]);

  function changeRange(nextRange: ChartRange) {
    if (nextRange === range) {
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    setRange(nextRange);
  }

  function retryLoading() {
    setIsLoading(true);
    setLoadError(null);
    setReloadVersion((version) => version + 1);
  }

  const isEmpty = data.every((point) => point.count === 0);

  return (
    <Card className="border border-border bg-card shadow-sm">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg font-semibold text-foreground sm:text-xl">
            Donation Requests Overview
          </CardTitle>
          <CardDescription className="mt-1">
            Track donation request activity over time.
          </CardDescription>
        </div>
        <div
          aria-label="Chart time period"
          className="flex w-full items-center gap-1 rounded-lg bg-muted p-1 sm:w-auto"
          role="group"
        >
          {RANGES.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={range === option.value ? "default" : "ghost"}
              aria-pressed={range === option.value}
              className="min-w-0 flex-1 px-3 sm:flex-none"
              onClick={() => changeRange(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ChartSkeleton />
        ) : loadError ? (
          <div className="flex h-[320px] flex-col items-center justify-center gap-4 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <AlertCircle aria-hidden="true" className="size-6" />
            </span>
            <div className="space-y-1">
              <h3 className="font-semibold text-foreground">
                We couldn&apos;t load the chart
              </h3>
              <p className="max-w-lg text-sm text-muted-foreground" role="alert">
                {loadError}
              </p>
            </div>
            <Button type="button" variant="outline" onClick={retryLoading}>
              Try again
            </Button>
          </div>
        ) : isEmpty ? (
          <div className="flex h-[320px] flex-col items-center justify-center gap-3 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BarChart3 aria-hidden="true" className="size-7" />
            </span>
            <p className="font-medium text-foreground">
              No requests in this period yet
            </p>
          </div>
        ) : (
          <RequestsChartPlot data={data} />
        )}
      </CardContent>
    </Card>
  );
}

export default RequestsChart;
