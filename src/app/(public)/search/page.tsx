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
import { useRef, useState, type FormEvent } from "react";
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
import { BloodGroupSelect } from "@/components/shared/BloodGroupSelect";
import { DistrictUpazilaSelect } from "@/components/shared/DistrictUpazilaSelect";
import { api } from "@/lib/api";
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
    <Card className="flex h-full min-h-64 flex-col border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 motion-safe:hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/10 sm:p-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-14 border-2 border-red-100 bg-red-50">
          {donor.avatar && <AvatarImage src={donor.avatar} alt={donor.name} />}
          <AvatarFallback className="text-base">
            {getInitials(donor.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-slate-900">
            {donor.name}
          </h3>
          <Badge className="mt-1 h-auto border border-red-200 bg-red-50 px-3 py-1 text-base font-bold text-red-700">
            {donor.bloodGroup}
          </Badge>
        </div>
      </div>

      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
        <div className="flex items-start gap-3 text-sm text-slate-600">
          <MapPin
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-red-600"
          />
          <p>
            <span className="font-medium text-slate-800">{donor.district}</span>
            <span>, {donor.upazila}</span>
          </p>
        </div>
        <div className="flex min-w-0 items-start gap-3 text-sm text-slate-600">
          <Mail
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-red-600"
          />
          <a
            href={`mailto:${donor.email}`}
            className="min-w-0 break-all transition-colors hover:text-red-700"
          >
            {donor.email}
          </a>
        </div>
      </div>
    </Card>
  );
}

function DonorCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="flex min-h-64 flex-col border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex items-center gap-4">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-36 max-w-full" />
          <Skeleton className="h-7 w-14 rounded-full" />
        </div>
      </div>
      <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
        <Skeleton className="h-4 w-44 max-w-full" />
        <Skeleton className="h-4 w-52 max-w-full" />
      </div>
    </Card>
  );
}

export default function SearchDonorsPage() {
  const [bloodGroup, setBloodGroup] = useState("");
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
    setBloodGroup("");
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
      <section className="px-4 pb-7 pt-6 sm:px-6 sm:pb-9 sm:pt-8 lg:px-8">
        <div className="relative isolate mx-auto w-full max-w-7xl overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-red-950 px-6 py-8 shadow-lg shadow-slate-900/10 sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="absolute -right-10 -top-20 -z-10 size-64 rounded-full border-[28px] border-red-500/10 sm:-right-4 sm:size-80"
          />
          <FadeIn>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-300">
              Find your match
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Search Blood Donors
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Find a blood donor by group or location and connect with someone
              ready to help.
            </p>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 sm:pb-16 lg:px-8">
        <Card className="gap-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
              Donor search
            </h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">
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
                    setBloodGroup(value);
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

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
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
          <div className="mt-6 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-10 text-center sm:py-12">
            <span className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-700">
              <Droplets aria-hidden="true" className="size-7" />
            </span>
            <h2 className="text-lg font-semibold text-slate-900">
              Ready to find a donor?
            </h2>
            <p className="max-w-md text-sm leading-6 text-slate-600">
              Choose a blood group or location and press Search.
            </p>
          </div>
        ) : (
          <section className="mt-8" aria-live="polite">
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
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
              <div className="flex flex-col items-center gap-4 rounded-2xl border border-red-100 bg-white px-5 py-12 text-center shadow-sm">
                <span className="flex size-12 items-center justify-center rounded-full bg-red-50 text-red-700">
                  <AlertCircle aria-hidden="true" className="size-6" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-semibold text-slate-900">
                    We couldn’t complete your search
                  </h3>
                  <p className="max-w-lg text-sm text-slate-600" role="alert">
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
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">
                <span className="flex size-14 items-center justify-center rounded-full bg-red-50 text-red-700">
                  <Droplets aria-hidden="true" className="size-7" />
                </span>
                <h3 className="text-lg font-semibold text-slate-900">
                  No donors found for this search
                </h3>
                <p className="max-w-md text-sm leading-6 text-slate-600">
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
