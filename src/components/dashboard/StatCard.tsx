import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface StatCardProps {
  icon: LucideIcon;
  title: string;
  value: number;
  prefix?: string;
}

const numberFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 2,
});

export function StatCard({ icon: Icon, title, value, prefix }: StatCardProps) {
  return (
    <Card className="card-stat h-full min-h-44 justify-between border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 sm:p-6">
      <span className="card-stat-icon flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-accent text-primary shadow-sm shadow-primary/10">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div>
        <p className="break-words text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {prefix}
          {numberFormatter.format(value)}
        </p>
        <h2 className="mt-2 text-sm font-medium leading-5 text-muted-foreground sm:text-base">
          {title}
        </h2>
      </div>
    </Card>
  );
}
