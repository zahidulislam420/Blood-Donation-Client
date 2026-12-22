"use client";

import {
  AlertCircle,
  Download,
  Droplets,
  LoaderCircle,
  Mail,
  MapPin,
  RotateCcw,
  Search as SearchIcon,
} from "lucide-react";
import {
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/motion/FadeIn";
import { Stagger } from "@/components/motion/Stagger";
import { StaggerItem } from "@/components/motion/StaggerItem";
import { SectionWave } from "@/components/shared/SectionWave";
import { BloodGroupSelect } from "@/components/shared/BloodGroupSelect";
import { DistrictUpazilaSelect } from "@/components/shared/DistrictUpazilaSelect";
import { api } from "@/lib/api";
import { BLOOD_GROUPS } from "@/lib/constants";
import { generateDonorsPdf } from "@/lib/pdf/generateDonorsPdf";

interface DonorSearchFilters {
  bloodGroup?: string;
  district?: string;
  upazila?: string;
}

interface Donor {
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  avatar: string | null;
}

interface DonorSearchResults {
  donors: Donor[];
  total: number;
}

type SearchStatus = "idle" | "loading" | "success" | "error";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("popstate", callback);
  return () => window.removeEventListener("popstate", callback);
}

function getLocationSearch() {
  return window.location.search;
}

function getServerLocationSearch() {
  return "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function requiredString(
  record: Record<string, unknown>,
  key: string,
  rowIndex: number,
): string {
  const value = record[key];
  if (typeof value !== "string" || !value) {
    throw new Error(
      `The server returned an invalid donor at row ${rowIndex + 1}.`,
    );
  }
  return value;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" && value ? value : null;
}

function parseDonor(value: unknown, index: number): Donor {
  if (!isRecord(value)) {
    throw new Error(`The server returned an invalid donor at row ${index + 1}.`);
  }

  return {
    name: requiredString(value, "name", index),
    email: requiredString(value, "email", index),
    bloodGroup: requiredString(value, "bloodGroup", index),
    district: requiredString(value, "district", index),
    upazila: requiredString(value, "upazila", index),
    avatar: optionalString(value.avatar) ?? optionalString(value.image),
  };
}

function readNonNegativeInteger(value: unknown): number {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim()
        ? Number(value)
        : Number.NaN;

  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error("The server returned an invalid donor count.");
  }
  return parsed;
}

function parseDonorSearchResults(payload: unknown): DonorSearchResults {
  if (!isRecord(payload) || !Array.isArray(payload.data)) {
    throw new Error("The server returned an invalid donor list.");
  }

  return {
    donors: payload.data.map(parseDonor),
    total: readNonNegativeInteger(payload.total),
  };
}

function getErrorMessage(error: unknown): string {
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

  if (error instanceof Error) {
    return error.message;
  }
  return "We couldn’t complete your search. Please try again.";
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "D"
  );
}

function DonorCard({ donor }: { donor: Donor }) {
  return (
    <>
      <Card className="card-donor-default-layout flex h-full min-h-64 flex-col border border-border bg-card p-5 shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 sm:p-6">
        <div className="flex items-center gap-4">
          <Avatar className="size-14 border-2 border-primary/25 bg-primary/10">
            {donor.avatar && <AvatarImage src={donor.avatar} alt={donor.name} />}
            <AvatarFallback className="text-base">
              {getInitials(donor.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold text-foreground">
              {donor.name}
            </h3>
            <Badge className="mt-1 h-auto border border-primary/25 bg-primary/10 px-3 py-1 text-base font-bold text-primary">
              {donor.bloodGroup}
            </Badge>
          </div>
        </div>
        <div className="mt-6 space-y-4 border-t border-border pt-5">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <p>
              <span className="font-medium text-foreground">{donor.district}</span>
              <span>, {donor.upazila}</span>
            </p>
          </div>
          <div className="flex min-w-0 items-start gap-3 text-sm text-muted-foreground">
            <Mail
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <a
              href={`mailto:${donor.email}`}
              className="min-w-0 break-all transition-colors hover:text-primary"
            >
              {donor.email}
            </a>
          </div>
        </div>
      </Card>
      <Card className="card-donor-light-layout hidden card-donor h-full min-h-64">
      <div className="card-donor-band">
        <span className="card-donor-blood">{donor.bloodGroup}</span>
      </div>
      <div className="card-donor-content">
        <Avatar className="card-donor-avatar">
          {donor.avatar && <AvatarImage src={donor.avatar} alt={donor.name} />}
          <AvatarFallback className="text-base">
            {getInitials(donor.name)}
          </AvatarFallback>
        </Avatar>
        <h3 className="mt-3 truncate text-lg font-semibold text-foreground">
          {donor.name}
        </h3>

        <div className="mt-4 space-y-4 border-t border-border pt-5">
          <div className="flex items-start gap-3 text-sm text-muted-foreground">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <p>
              <span className="font-medium text-foreground">{donor.district}</span>
              <span>, {donor.upazila}</span>
            </p>
          </div>
          <div className="flex min-w-0 items-start gap-3 text-sm text-muted-foreground">
            <Mail
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-primary"
            />
            <a
              href={`mailto:${donor.email}`}
              className="min-w-0 break-all transition-colors hover:text-primary"
            >
              {donor.email}
            </a>
          </div>
        </div>
      </div>
      </Card>
    </>
  );
}

function DonorCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="flex min-h-64 flex-col border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-36 max-w-full" />
          <Skeleton className="h-7 w-14 rounded-full" />
        </div>
      </div>
      <div className="mt-6 space-y-4 border-t border-border pt-5">
        <Skeleton className="h-4 w-44 max-w-full" />
        <Skeleton className="h-4 w-52 max-w-full" />
      </div>
    </Card>
  );
}

export default function SearchDonorsPage() {
  const locationSearch = useSyncExternalStore(
    subscribeToLocation,
    getLocationSearch,
    getServerLocationSearch,
  );
  const requestedBloodGroup = new URLSearchParams(locationSearch).get(
    "bloodGroup",
  );
  const queryBloodGroup =
    BLOOD_GROUPS.find((group) => group === requestedBloodGroup) ?? "";
  const [bloodGroupOverride, setBloodGroupOverride] = useState<string | null>(
    null,
  );
  const bloodGroup = bloodGroupOverride ?? queryBloodGroup;
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [donors, setDonors] = useState<Donor[]>([]);
  const [total, setTotal] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [submittedFilters, setSubmittedFilters] =
    useState<DonorSearchFilters | null>(null);
  const requestId = useRef(0);

  async function runSearch(filters: DonorSearchFilters) {
    const currentRequestId = ++requestId.current;
    setStatus("loading");
    setSearchError(null);
    setDonors([]);
    setTotal(0);

    try {
      const response = await api.get<unknown>("/api/donors/search", {
        params: filters,
      });
      const result = parseDonorSearchResults(response.data);

      if (currentRequestId !== requestId.current) {
        return;
      }
      setDonors(result.donors);
      setTotal(result.total);
      setStatus("success");
    } catch (error) {
      if (currentRequestId !== requestId.current) {
        return;
      }
      setSearchError(getErrorMessage(error));
      setStatus("error");
    }
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const filters: DonorSearchFilters = {};
    if (bloodGroup) filters.bloodGroup = bloodGroup;
    if (district) filters.district = district;
    if (upazila) filters.upazila = upazila;

    if (Object.keys(filters).length === 0) {
      setValidationError("Select at least one filter");
      return;
    }

    setValidationError(null);
    setSubmittedFilters(filters);
    void runSearch(filters);
  }

  function handleReset() {
    requestId.current += 1;
    setBloodGroupOverride("");
    setDistrict("");
    setUpazila("");
    setStatus("idle");
    setDonors([]);
    setTotal(0);
    setSearchError(null);
    setValidationError(null);
    setSubmittedFilters(null);
  }

  function handleTryAgain() {
    if (submittedFilters) {
      void runSearch(submittedFilters);
    }
  }

  async function handleDownloadPdf() {
    if (
      isDownloadingPdf ||
      status !== "success" ||
      donors.length === 0 ||
      !submittedFilters
    ) {
      return;
    }

    setIsDownloadingPdf(true);
    try {
      await generateDonorsPdf(donors, submittedFilters);
      toast.success("PDF downloaded");
    } catch {
      toast.error("Could not generate the PDF");
    } finally {
      setIsDownloadingPdf(false);
    }
  }

  function clearValidationError() {
    if (validationError) setValidationError(null);
  }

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
              Find your match
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Search Blood Donors
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Find a blood donor by group or location and connect with someone
              ready to help.
            </p>
          </FadeIn>
        </div>
        <SectionWave tone="tint" />
      </section>

      <section className="bg-tint mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <Card className="gap-0 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-foreground sm:text-xl">
              Donor search
            </h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Choose one or more filters to find donors in your community.
            </p>
          </div>

          <form onSubmit={handleSearch} className="space-y-6">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="donor-blood-group">Blood group</Label>
                <BloodGroupSelect
                  id="donor-blood-group"
                  value={bloodGroup}
                  onChange={(value) => {
                    setBloodGroupOverride(value);
                    clearValidationError();
                  }}
                  disabled={status === "loading"}
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium leading-none">Location</p>
                <DistrictUpazilaSelect
                  district={district}
                  upazila={upazila}
                  onDistrictChange={(value) => {
                    setDistrict(value);
                    clearValidationError();
                  }}
                  onUpazilaChange={(value) => {
                    setUpazila(value);
                    clearValidationError();
                  }}
                  disabled={status === "loading"}
                />
              </div>
            </div>

            {validationError && (
              <p className="text-sm font-medium text-destructive" role="alert">
                {validationError}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="h-10 w-full motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] sm:w-auto"
              >
                <RotateCcw aria-hidden="true" />
                Reset
              </Button>
              <Button
                type="submit"
                disabled={status === "loading"}
                className="h-10 w-full motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] sm:w-auto"
              >
                <SearchIcon aria-hidden="true" />
                Search
              </Button>
            </div>
          </form>
        </Card>

        {status === "idle" ? (
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-background/70 px-5 py-10 text-center sm:py-12">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Droplets aria-hidden="true" className="size-7" />
            </span>
            <h2 className="text-lg font-semibold text-foreground">
              Ready to find a donor?
            </h2>
            <p className="max-w-md text-sm leading-6 text-muted-foreground">
              Choose a blood group or location and press Search.
            </p>
          </div>
        ) : (
          <section className="mt-8" aria-live="polite">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-foreground sm:text-xl">
                {status === "success"
                  ? `${total} ${total === 1 ? "donor" : "donors"} found`
                  : status === "loading"
                    ? "Searching for donors"
                    : "Donor search"}
              </h2>
              {status === "success" && donors.length > 0 && (
                <Button
                  type="button"
                  onClick={() => void handleDownloadPdf()}
                  disabled={isDownloadingPdf}
                  className="h-10 w-full motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98] sm:w-auto"
                >
                  {isDownloadingPdf ? (
                    <LoaderCircle
                      aria-hidden="true"
                      className="animate-spin"
                    />
                  ) : (
                    <Download aria-hidden="true" />
                  )}
                  {isDownloadingPdf ? "Generating PDF..." : "Download PDF"}
                </Button>
              )}
            </div>

            {status === "loading" ? (
              <div
                className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3"
                role="status"
                aria-label="Loading donors"
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <DonorCardSkeleton key={index} />
                ))}
              </div>
            ) : status === "error" ? (
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-primary/25 bg-card px-5 py-12 text-center shadow-sm">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <AlertCircle aria-hidden="true" className="size-6" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-semibold text-foreground">
                    We couldn’t complete your search
                  </h3>
                  <p className="max-w-lg text-sm text-muted-foreground" role="alert">
                    {searchError}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleTryAgain}
                  disabled={!submittedFilters}
                  className="motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]"
                >
                  Try again
                </Button>
              </div>
            ) : donors.length > 0 ? (
              <Stagger className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {donors.map((donor) => (
                  <StaggerItem key={donor.email} className="h-full">
                    <DonorCard donor={donor} />
                  </StaggerItem>
                ))}
              </Stagger>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-5 py-12 text-center shadow-sm">
                <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Droplets aria-hidden="true" className="size-7" />
                </span>
                <h3 className="text-lg font-semibold text-foreground">
                  No donors found for this search
                </h3>
                <p className="max-w-md text-sm leading-6 text-muted-foreground">
                  Try a different blood group or location to see more donors.
                </p>
              </div>
            )}
          </section>
        )}
      </section>
    </div>
  );
}
