"use client";

import { cn } from "@/lib/utils";
import { CATEGORY_ICONS, CATEGORY_ICON_KEYS } from "@/lib/category-meta";

export function IconPicker({
  value,
  onChange,
  color,
}: {
  value: string;
  onChange: (icon: string) => void;
  color: string;
}) {
  return (
    <div className="grid grid-cols-7 gap-2">
      {CATEGORY_ICON_KEYS.map((key) => {
        const Icon = CATEGORY_ICONS[key];
        const selected = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={cn(
              "flex size-9 items-center justify-center rounded-lg border transition-colors",
              selected ? "border-transparent ring-2 ring-offset-1 ring-offset-card" : "border-border hover:bg-secondary"
            )}
            style={selected ? { backgroundColor: `${color}1a`, color, boxShadow: `0 0 0 2px ${color}` } : undefined}
            aria-label={key}
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
