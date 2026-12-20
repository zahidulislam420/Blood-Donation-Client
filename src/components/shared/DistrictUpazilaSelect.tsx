"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { districts, upazilas } from "@/lib/data/locations";

interface DistrictUpazilaSelectProps {
  district: string;
  upazila: string;
  onDistrictChange: (district: string) => void;
  onUpazilaChange: (upazila: string) => void;
  disabled?: boolean;
  districtError?: string;
  upazilaError?: string;
}

export function DistrictUpazilaSelect({
  district,
  upazila,
  onDistrictChange,
  onUpazilaChange,
  disabled = false,
  districtError,
  upazilaError,
}: DistrictUpazilaSelectProps) {
  const districtId = useId();
  const upazilaId = useId();
  const selectedDistrict = districts.find((item) => item.name === district);
  const districtUpazilas = selectedDistrict
    ? upazilas.filter((item) => item.district_id === selectedDistrict.id)
    : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor={districtId}>District</Label>
        <Select
          value={district}
          disabled={disabled}
          onValueChange={(nextDistrict) => {
            const districtName =
              typeof nextDistrict === "string" ? nextDistrict : "";
            onDistrictChange(districtName);
            onUpazilaChange("");
          }}
        >
          <SelectTrigger
            id={districtId}
            className="w-full"
            aria-invalid={Boolean(districtError)}
            aria-describedby={districtError ? `${districtId}-error` : undefined}
          >
            <SelectValue placeholder="Select district" />
          </SelectTrigger>
          <SelectContent>
            {districts.map((item) => (
              <SelectItem key={item.id} value={item.name}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {districtError && (
          <p
            id={`${districtId}-error`}
            className="text-sm text-destructive"
            role="alert"
          >
            {districtError}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor={upazilaId}>Upazila</Label>
        <Select
          value={upazila}
          disabled={disabled || !selectedDistrict}
          onValueChange={(nextUpazila) => {
            if (typeof nextUpazila === "string") {
              onUpazilaChange(nextUpazila);
            }
          }}
        >
          <SelectTrigger
            id={upazilaId}
            className="w-full"
            aria-invalid={Boolean(upazilaError)}
            aria-describedby={upazilaError ? `${upazilaId}-error` : undefined}
          >
            <SelectValue placeholder="Select upazila" />
          </SelectTrigger>
          <SelectContent>
            {districtUpazilas.map((item) => (
              <SelectItem key={item.id} value={item.name}>
                {item.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {upazilaError && (
          <p
            id={`${upazilaId}-error`}
            className="text-sm text-destructive"
            role="alert"
          >
            {upazilaError}
          </p>
        )}
      </div>
    </div>
  );
}
