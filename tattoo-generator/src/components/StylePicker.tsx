"use client";

import { cn } from "@/lib/utils";

export const TATTOO_STYLES = [
  {
    key: "blackwork",
    label: "Blackwork",
    description: "Bold solid black ink, high contrast",
    icon: "◼",
  },
  {
    key: "watercolor",
    label: "Watercolor",
    description: "Soft color washes, painterly edges",
    icon: "🎨",
  },
  {
    key: "geometric",
    label: "Geometric",
    description: "Precise linework, symmetrical shapes",
    icon: "◇",
  },
  {
    key: "japanese",
    label: "Japanese",
    description: "Irezumi style, bold outlines, rich fills",
    icon: "🌸",
  },
  {
    key: "minimalist",
    label: "Minimalist",
    description: "Fine single-needle lines, delicate",
    icon: "—",
  },
  {
    key: "tribal",
    label: "Tribal",
    description: "Solid black, ethnic patterns",
    icon: "⬡",
  },
  {
    key: "neo_traditional",
    label: "Neo-Traditional",
    description: "Illustrative shading, vivid colors",
    icon: "✦",
  },
] as const;

export type TattooStyle = (typeof TATTOO_STYLES)[number]["key"];

interface StylePickerProps {
  value: TattooStyle;
  onChange: (style: TattooStyle) => void;
}

export function StylePicker({ value, onChange }: StylePickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {TATTOO_STYLES.map((style) => {
        const isSelected = value === style.key;
        return (
          <button
            key={style.key}
            type="button"
            onClick={() => onChange(style.key)}
            className={cn(
              "group flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isSelected
                ? "border-primary bg-primary/5 ring-2 ring-primary ring-offset-2 ring-offset-background"
                : "border-border hover:border-muted-foreground/50 hover:bg-accent/30"
            )}
          >
            <span className="text-xl leading-none" aria-hidden>
              {style.icon}
            </span>
            <span className="text-sm font-medium leading-tight">{style.label}</span>
            <span className="text-xs text-muted-foreground leading-snug">
              {style.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
