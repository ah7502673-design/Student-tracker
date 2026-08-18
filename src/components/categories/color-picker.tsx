"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CATEGORY_COLORS } from "@/lib/category-meta";

export function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {CATEGORY_COLORS.map((color) => {
        const selected = value.toLowerCase() === color.toLowerCase();
        return (
          <button
            key={color}
            type="button"
            onClick={() => onChange(color)}
            className="flex size-8 items-center justify-center rounded-full ring-offset-2 ring-offset-card transition-transform hover:scale-105"
            style={{ backgroundColor: color, boxShadow: selected ? `0 0 0 2px ${color}` : undefined }}
            aria-label={color}
          >
            {selected && <Check className="size-4 text-white drop-shadow" />}
          </button>
        );
      })}
      <label
        className="relative flex size-8 items-center justify-center overflow-hidden rounded-full border border-dashed border-border text-[9px] text-muted-foreground"
        title="Custom color"
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        <span
          className="pointer-events-none absolute inset-0.5 rounded-full"
          style={{ backgroundColor: CATEGORY_COLORS.includes(value) ? "transparent" : value }}
        />
        {CATEGORY_COLORS.includes(value) && "+"}
      </label>
    </div>
  );
}
