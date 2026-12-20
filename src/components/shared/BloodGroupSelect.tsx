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
  disabled?: boolean;
  placeholder?: string;
  id?: string;
}

export function BloodGroupSelect({
  value,
  onChange,
  disabled = false,
  placeholder = "Select blood group",
  id,
}: BloodGroupSelectProps) {
  return (
    <Select
      value={value}
      disabled={disabled}
      onValueChange={(nextValue) => {
        if (typeof nextValue === "string") {
          onChange(nextValue);
        }
      }}
    >
      <SelectTrigger id={id} className="w-full">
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
