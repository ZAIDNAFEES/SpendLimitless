import { CreditCard, X } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import type {
  CurrencyCode,
  ExpenseCategory,
  SubscriptionItem,
  SubscriptionStatus,
} from "../types/clearspend";

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  editingItem: SubscriptionItem | null;
  onSave: (item: SubscriptionItem, isEdit: boolean) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  "Subscriptions",
  "Bills & Utilities",
  "Health & Fitness",
  "Food & Dining",
  "Transport",
  "Shopping",
  "Other",
];

const STATUSES: SubscriptionStatus[] = ["Active", "Flagged to Cancel", "Paused"];

export function SubscriptionModal({
  isOpen,
  onClose,
  currency,
  editingItem,
  onSave,
}: SubscriptionModalProps) {
  const [name, setName] = useState("");
  const [monthlyAmount, setMonthlyAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Subscriptions");
  const [billingDay, setBillingDay] = useState("1");
  const [status, setStatus] = useState<SubscriptionStatus>("Active");
  const [usageNote, setUsageNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setMonthlyAmount(String(editingItem.monthlyAmount));
      setCategory(editingItem.category);
      setBillingDay(String(editingItem.billingDay));
      setStatus(editingItem.status);
      setUsageNote(editingItem.usageNote);
    } else {
      setName("");
      setMonthlyAmount("");
      setCategory("Subscriptions");
      setBillingDay(String(new Date().getDate()));
      setStatus("Active");
      setUsageNote("");
    }
    setError(null);
  }, [editingItem, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Math.round(Number(monthlyAmount) * 100) / 100;
    const day = Number(billingDay);
    if (!name.trim()) {
      setError("Enter a subscription name.");
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      setError("Enter a valid positive monthly amount.");
      return;
    }

    onSave(
      {
        id: editingItem ? editingItem.id : `sub-${Date.now()}`,
        name: name.trim(),
        monthlyAmount: num,
        category,
        billingDay: Math.min(31, Math.max(1, Number.isFinite(day) ? Math.round(day) : 1)),
        status,
        usageNote: usageNote.trim(),
      },
      Boolean(editingItem)
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sub-modal-title"
    >
      <div className="animate-modal-rise max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 no-scrollbar sm:max-w-md sm:rounded-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700"
        />
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-accent-soft text-accent flex h-9 w-9 items-center justify-center rounded-xl">
              <CreditCard className="h-4 w-4 stroke-[1.9]" />
            </div>
            <h2
              id="sub-modal-title"
              className="font-display text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              {editingItem ? "Edit Subscription" : "Add Subscription"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Service Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Subscription or recurring bill name"
              className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Monthly ({currency === "INR" ? "₹" : "$"})
              </label>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={monthlyAmount}
                onChange={(e) => setMonthlyAmount(e.target.value)}
                placeholder="0.00"
                className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 font-mono text-sm font-medium text-zinc-900 tabular-nums placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Billing Day (1–31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={billingDay}
                onChange={(e) => setBillingDay(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 font-mono text-sm text-zinc-900 tabular-nums focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
                className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3 text-sm text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
                className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3 text-sm text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
              Note (Optional)
            </label>
            <input
              type="text"
              value={usageNote}
              onChange={(e) => setUsageNote(e.target.value)}
              placeholder="Optional note"
              className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
              {error}
            </p>
          )}

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] flex-1 rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-accent min-h-[44px] flex-[1.4] rounded-xl px-4 text-sm font-semibold text-white transition-colors"
            >
              {editingItem ? "Save Changes" : "Add Subscription"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
