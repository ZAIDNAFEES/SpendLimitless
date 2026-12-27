import {
  Car,
  HeartPulse,
  Receipt,
  Repeat,
  ShoppingBag,
  Utensils,
  Zap,
} from "lucide-react";
import type { ExpenseCategory } from "../types/clearspend";

const CATEGORY_ICON_STYLES: Record<
  ExpenseCategory,
  { icon: typeof Receipt; bgClass: string; textClass: string }
> = {
  "Food & Dining": {
    icon: Utensils,
    bgClass: "bg-indigo-50/90 dark:bg-indigo-950/55",
    textClass: "text-indigo-600 dark:text-indigo-400",
  },
  Transport: {
    icon: Car,
    bgClass: "bg-sky-50/90 dark:bg-sky-950/55",
    textClass: "text-sky-600 dark:text-sky-400",
  },
  Subscriptions: {
    icon: Repeat,
    bgClass: "bg-violet-50/90 dark:bg-violet-950/55",
    textClass: "text-violet-600 dark:text-violet-400",
  },
  "Bills & Utilities": {
    icon: Zap,
    bgClass: "bg-teal-50/90 dark:bg-teal-950/55",
    textClass: "text-teal-600 dark:text-teal-400",
  },
  Shopping: {
    icon: ShoppingBag,
    bgClass: "bg-amber-50/90 dark:bg-amber-950/55",
    textClass: "text-amber-600 dark:text-amber-400",
  },
  "Health & Fitness": {
    icon: HeartPulse,
    bgClass: "bg-emerald-50/90 dark:bg-emerald-950/55",
    textClass: "text-emerald-600 dark:text-emerald-400",
  },
  Other: {
    icon: Receipt,
    bgClass: "bg-zinc-100 dark:bg-zinc-800",
    textClass: "text-zinc-600 dark:text-zinc-400",
  },
};

export function CategoryIconTile({
  category,
  size = "md",
}: {
  category: ExpenseCategory;
  size?: "sm" | "md";
}) {
  const cfg = CATEGORY_ICON_STYLES[category] ?? CATEGORY_ICON_STYLES.Other;
  const Icon = cfg.icon;
  const boxClass = size === "sm" ? "h-7 w-7 rounded-lg" : "h-10 w-10 rounded-xl";
  const iconClass = size === "sm" ? "h-3.5 w-3.5" : "h-[18px] w-[18px]";

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center ${boxClass} ${cfg.bgClass} ${cfg.textClass}`}
    >
      <Icon className={`${iconClass} stroke-[1.8]`} />
    </div>
  );
}
