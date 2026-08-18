import {
  Utensils,
  Bus,
  BookOpen,
  Home,
  Film,
  ShoppingBag,
  HeartPulse,
  Wifi,
  Plane,
  Gift,
  Coffee,
  Dumbbell,
  Briefcase,
  Wallet,
  GraduationCap,
  PiggyBank,
  Landmark,
  Banknote,
  Laptop,
  Shirt,
  Fuel,
  Pill,
  Music,
  Gamepad2,
  Baby,
  PawPrint,
  Tag,
  TrendingUp,
  HandCoins,
  Receipt,
  type LucideIcon,
} from "lucide-react";

/** Curated icon set for categories — value is stored on Category.icon */
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  utensils: Utensils,
  bus: Bus,
  book: BookOpen,
  home: Home,
  film: Film,
  shopping: ShoppingBag,
  health: HeartPulse,
  wifi: Wifi,
  plane: Plane,
  gift: Gift,
  coffee: Coffee,
  gym: Dumbbell,
  briefcase: Briefcase,
  wallet: Wallet,
  education: GraduationCap,
  savings: PiggyBank,
  bank: Landmark,
  cash: Banknote,
  laptop: Laptop,
  clothing: Shirt,
  fuel: Fuel,
  pharmacy: Pill,
  music: Music,
  gaming: Gamepad2,
  baby: Baby,
  pet: PawPrint,
  income: TrendingUp,
  freelance: HandCoins,
  bill: Receipt,
  tag: Tag,
};

export const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICONS);

export function getCategoryIcon(icon?: string | null): LucideIcon {
  return (icon && CATEGORY_ICONS[icon]) || Tag;
}

/** Curated color swatches for the category color picker */
export const CATEGORY_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#ef4444", // red
  "#f97316", // orange
  "#f59e0b", // amber
  "#84cc16", // lime
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#64748b", // slate
];

export const DEFAULT_INCOME_CATEGORIES = [
  { name: "Allowance", icon: "wallet", color: "#22c55e" },
  { name: "Part-time Job", icon: "briefcase", color: "#3b82f6" },
  { name: "Freelance", icon: "freelance", color: "#14b8a6" },
  { name: "Scholarship", icon: "education", color: "#8b5cf6" },
  { name: "Gift", icon: "gift", color: "#ec4899" },
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: "Food", icon: "utensils", color: "#f97316" },
  { name: "Transport", icon: "bus", color: "#f59e0b" },
  { name: "Books & Supplies", icon: "book", color: "#6366f1" },
  { name: "Rent", icon: "home", color: "#ef4444" },
  { name: "Entertainment", icon: "film", color: "#ec4899" },
  { name: "Shopping", icon: "shopping", color: "#84cc16" },
  { name: "Health", icon: "health", color: "#06b6d4" },
  { name: "Subscriptions", icon: "wifi", color: "#64748b" },
];
