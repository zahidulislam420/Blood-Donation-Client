"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BLOOD_GROUPS } from "@/lib/constants";

interface BloodGroupSelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function BloodGroupSelect({
  value,
  onChange,
  placeholder = "Select blood group",
}: BloodGroupSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(nextValue) => {
        if (typeof nextValue === "string") {
          onChange(nextValue);
        }
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {BLOOD_GROUPS.map((bloodGroup) => (
          <SelectItem key={bloodGroup} value={bloodGroup}>
            {bloodGroup}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
