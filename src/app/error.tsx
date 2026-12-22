"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function ErrorPage({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-1 items-center justify-center bg-background px-4 py-12">
      <Card className="card-premium w-full max-w-lg border border-border bg-card shadow-sm">
        <CardContent
          className="flex flex-col items-center gap-4 py-10 text-center sm:py-12"
          role="alert"
        >
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <AlertCircle aria-hidden="true" className="size-6" />
          </span>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-foreground">
              Something went wrong
            </h1>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              We couldn&apos;t load this page. Please try again.
            </p>
          </div>
          <Button type="button" onClick={retry}>
            Try again
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
