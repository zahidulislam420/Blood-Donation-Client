"use client";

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
}

export function DistrictUpazilaSelect({
  district,
  upazila,
  onDistrictChange,
  onUpazilaChange,
}: DistrictUpazilaSelectProps) {
  const selectedDistrict = districts.find((item) => item.name === district);
  const districtUpazilas = selectedDistrict
    ? upazilas.filter((item) => item.district_id === selectedDistrict.id)
    : [];

  return (
    <div className="flex flex-col gap-4">
      <Select
        value={district}
        onValueChange={(nextDistrict) => {
          const districtName =
            typeof nextDistrict === "string" ? nextDistrict : "";
          onDistrictChange(districtName);
          onUpazilaChange("");
        }}
      >
        <SelectTrigger className="w-full">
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

      <Select
        value={upazila}
        disabled={!selectedDistrict}
        onValueChange={(nextUpazila) => {
          if (typeof nextUpazila === "string") {
            onUpazilaChange(nextUpazila);
          }
        }}
      >
        <SelectTrigger className="w-full">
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
    </div>
  );
}
