export type CurrencyCode = "INR" | "USD";

export type AccentTheme = "indigo" | "emerald" | "cobalt";

export type ExpenseCategory =
  | "Food & Dining"
  | "Transport"
  | "Subscriptions"
  | "Bills & Utilities"
  | "Shopping"
  | "Health & Fitness"
  | "Other";

export type SubscriptionStatus = "Active" | "Flagged to Cancel" | "Paused";

export interface ExpenseEntry {
  id: string;
  merchant: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  isRecurring: boolean;
  note: string;
  source: "Manual" | "SMS Parser" | "On-Device Regex";
}

export interface SubscriptionItem {
  id: string;
  name: string;
  monthlyAmount: number;
  category: ExpenseCategory;
  billingDay: number;
  status: SubscriptionStatus;
  usageNote: string;
}

export interface ParsedTransactionDraft {
  merchant: string;
  amount: number;
  category: ExpenseCategory;
  isRecurring: boolean;
  note: string;
}
