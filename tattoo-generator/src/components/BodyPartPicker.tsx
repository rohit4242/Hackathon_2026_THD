"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BODY_PARTS = [
  "forearm",
  "upper arm",
  "shoulder",
  "wrist",
  "hand",
  "chest",
  "back",
  "lower back",
  "ribs",
  "neck",
  "thigh",
  "calf",
  "ankle",
] as const;
export type BodyPart = (typeof BODY_PARTS)[number];

interface BodyPartPickerProps {
  value: BodyPart;
  onChange: (part: BodyPart) => void;
}

export function BodyPartPicker({ value, onChange }: BodyPartPickerProps) {
  return (
    <Select value={value} onValueChange={(v) => onChange(v as BodyPart)}>
      <SelectTrigger id="body-part" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {BODY_PARTS.map((part) => (
          <SelectItem key={part} value={part}>
            {part.split(" ").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
