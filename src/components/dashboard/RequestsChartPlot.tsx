"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";

interface RequestChartPoint {
  label: string;
  count: number;
}

function RequestsTooltip({
  active,
  label,
  payload,
}: TooltipContentProps) {
  if (!active || payload.length === 0) {
    return null;
  }

  const count = payload[0]?.value;
  if (typeof count !== "number") {
    return null;
  }

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground shadow-lg">
      {label}: {count} requests
    </div>
  );
}

export default function RequestsChartPlot({
  data,
}: {
  data: RequestChartPoint[];
}) {
  return (
    <div className="h-[320px] w-full" role="img" aria-label="Donation requests by period">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 18, left: -18 }}
        >
          <CartesianGrid
            stroke="var(--border)"
            strokeDasharray="3 3"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 10 }}
            tickMargin={10}
            interval="preserveStartEnd"
            minTickGap={16}
            angle={-35}
            textAnchor="end"
            height={58}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            width={36}
          />
          <Tooltip
            content={RequestsTooltip}
            cursor={{ fill: "var(--primary)", fillOpacity: 0.12 }}
          />
          <Bar
            dataKey="count"
            fill="var(--chart-1)"
            radius={[6, 6, 0, 0]}
            maxBarSize={48}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
