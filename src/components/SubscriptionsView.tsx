import { CalendarRange, CreditCard, Pencil, Plus, Repeat, Scissors, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { formatMoney } from "../lib/spendEngine";
import type {
  CurrencyCode,
  SubscriptionItem,
  SubscriptionStatus,
} from "../types/clearspend";

interface SubscriptionsViewProps {
  currency: CurrencyCode;
  subscriptions: SubscriptionItem[];
  onAddNew: () => void;
  onEdit: (item: SubscriptionItem) => void;
  onUpdateStatus: (id: string, status: SubscriptionStatus) => void;
  onDelete: (id: string) => void;
}

export function SubscriptionsView({
  currency,
  subscriptions,
  onAddNew,
  onEdit,
  onUpdateStatus,
  onDelete,
}: SubscriptionsViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const activeMonthly = subscriptions
      .filter((s) => s.status !== "Paused")
      .reduce((sum, s) => sum + s.monthlyAmount, 0);
    const flaggedMonthly = subscriptions
      .filter((s) => s.status === "Flagged to Cancel")
      .reduce((sum, s) => sum + s.monthlyAmount, 0);
    return {
      activeMonthly,
      annualized: activeMonthly * 12,
      flaggedAnnual: flaggedMonthly * 12,
    };
  }, [subscriptions]);

  return (
    <div className="space-y-5">
      {/* Compact Summary Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium text-zinc-500 whitespace-nowrap sm:text-xs dark:text-zinc-400">
            <span>Monthly</span>
            <Repeat className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
          </div>
          <div className="mt-1.5 font-display text-lg font-semibold text-zinc-900 tabular-nums sm:text-2xl dark:text-zinc-100">
            {formatMoney(metrics.activeMonthly, currency)}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium text-zinc-500 whitespace-nowrap sm:text-xs dark:text-zinc-400">
            <span>Yearly</span>
            <CalendarRange className="h-3.5 w-3.5 shrink-0 text-zinc-400 dark:text-zinc-500" />
          </div>
          <div className="mt-1.5 font-display text-lg font-semibold text-zinc-900 tabular-nums sm:text-2xl dark:text-zinc-100">
            {formatMoney(metrics.annualized, currency)}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-5 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium text-zinc-500 whitespace-nowrap sm:text-xs dark:text-zinc-400">
            <span>Saved / Yr</span>
            <Scissors className="h-3.5 w-3.5 shrink-0 text-emerald-600/80 dark:text-emerald-400/80" />
          </div>
          <div className="mt-1.5 font-display text-lg font-semibold text-emerald-600 tabular-nums sm:text-2xl dark:text-emerald-400">
            {formatMoney(metrics.flaggedAnnual, currency)}
          </div>
        </div>
      </div>

      {/* Subscriptions List */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-4 border-b border-zinc-100 px-4 py-3.5 sm:px-5 dark:border-zinc-800">
          <div>
            <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Subscriptions
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {subscriptions.length} {subscriptions.length === 1 ? "plan" : "plans"}
            </p>
          </div>

          <button
            type="button"
            onClick={onAddNew}
            className="bg-accent inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white transition-all active:scale-[0.98] whitespace-nowrap shrink-0 sm:px-4"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
            Add Plan
          </button>
        </div>

        {subscriptions.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="bg-accent-soft text-accent mx-auto flex h-12 w-12 items-center justify-center rounded-2xl">
              <CreditCard className="h-5 w-5 stroke-[1.8]" />
            </div>
            <p className="mt-4 font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              No subscriptions added
            </p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Add your recurring plans or bills to track monthly and yearly fixed costs.
            </p>
            <button
              type="button"
              onClick={onAddNew}
              className="bg-accent mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white transition-all active:scale-[0.98]"
            >
              <Plus className="h-4 w-4 stroke-[2.2]" />
              Add Subscription
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {subscriptions.map((sub) => {
              const isConfirming = confirmDeleteId === sub.id;
              const initialLetter = sub.name.trim().charAt(0).toUpperCase() || "S";
              return (
                <div
                  key={sub.id}
                  className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-zinc-50/70 sm:flex-row sm:items-center sm:justify-between sm:px-5 dark:hover:bg-zinc-800/30"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div
                      aria-hidden="true"
                      className="bg-accent-soft text-accent flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-sm font-semibold"
                    >
                      {initialLetter}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {sub.name}
                        </span>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {sub.category} · Day {sub.billingDay}
                        </span>
                      </div>
                      {sub.usageNote && (
                        <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {sub.usageNote}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <span className="font-mono text-sm font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                      {formatMoney(sub.monthlyAmount, currency)}/mo
                    </span>

                    <div className="flex items-center gap-1.5">
                      <select
                        value={sub.status}
                        onChange={(e) =>
                          onUpdateStatus(sub.id, e.target.value as SubscriptionStatus)
                        }
                        aria-label={`Status for ${sub.name}`}
                        className={`min-h-[38px] rounded-xl border px-2.5 text-xs font-medium focus:outline-none ${
                          sub.status === "Flagged to Cancel"
                            ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                            : sub.status === "Paused"
                              ? "border-zinc-200 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
                              : "border-zinc-200 bg-[#FAF9F6] text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                        }`}
                      >
                        <option value="Active">Active</option>
                        <option value="Flagged to Cancel">Flagged to Cancel</option>
                        <option value="Paused">Paused</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onEdit(sub)}
                        aria-label={`Edit ${sub.name}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[36px] rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDelete(sub.id);
                              setConfirmDeleteId(null);
                            }}
                            className="min-h-[36px] rounded-lg bg-rose-600 px-2.5 text-xs font-semibold text-white hover:bg-rose-700"
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(sub.id)}
                          aria-label={`Delete ${sub.name}`}
                          className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
