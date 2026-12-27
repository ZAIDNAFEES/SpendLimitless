import { ArrowRight, Calendar, Check, Pencil, Plus, X } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { formatMoney } from "../lib/spendEngine";
import type { CurrencyCode, ExpenseEntry } from "../types/clearspend";
import { CategoryIconTile } from "./CategoryBadgeIcon";

interface DashboardViewProps {
  currency: CurrencyCode;
  monthlyBudget: number;
  setMonthlyBudget: (amount: number) => void;
  expenses: ExpenseEntry[];
  onOpenAdd: () => void;
  onEditExpense: (expense: ExpenseEntry) => void;
  onViewTransactions: () => void;
}

export function DashboardView({
  currency,
  monthlyBudget,
  setMonthlyBudget,
  expenses,
  onOpenAdd,
  onEditExpense,
  onViewTransactions,
}: DashboardViewProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState("");

  const now = new Date();
  const currentMonthKey = now.toISOString().slice(0, 7);
  const currentMonthLabel = now.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const monthSpent = useMemo(
    () =>
      expenses
        .filter((e) => e.date.startsWith(currentMonthKey))
        .reduce((sum, e) => sum + e.amount, 0),
    [expenses, currentMonthKey]
  );

  const recentTransactions = useMemo(
    () =>
      [...expenses]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [expenses]
  );

  const hasBudget = monthlyBudget > 0;
  const remaining = monthlyBudget - monthSpent;
  const isOverBudget = hasBudget && remaining < 0;
  const progressPercent = hasBudget
    ? Math.min(100, Math.round((monthSpent / monthlyBudget) * 100))
    : 0;

  const openBudgetEditor = () => {
    setBudgetInput(monthlyBudget > 0 ? String(monthlyBudget) : "");
    setEditingBudget(true);
  };

  const handleSaveBudget = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = budgetInput.trim();
    if (trimmed === "") {
      setMonthlyBudget(0);
      setEditingBudget(false);
      return;
    }
    const parsed = Math.round(Number(trimmed) * 100) / 100;
    if (Number.isFinite(parsed) && parsed >= 0) {
      setMonthlyBudget(parsed);
      setEditingBudget(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Primary Monthly Wallet Card */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-7 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <Calendar className="h-3.5 w-3.5 stroke-[1.8]" />
              <span>{currentMonthLabel} · Spent this month</span>
            </div>
            <div className="mt-1.5 font-display text-4xl font-semibold tracking-tight text-zinc-900 tabular-nums sm:text-[2.65rem] dark:text-zinc-100">
              {formatMoney(monthSpent, currency)}
            </div>

            {!editingBudget ? (
              <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                {hasBudget ? (
                  <>
                    <span
                      className={`font-mono font-medium tabular-nums ${
                        isOverBudget
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-zinc-700 dark:text-zinc-300"
                      }`}
                    >
                      {isOverBudget
                        ? `${formatMoney(Math.abs(remaining), currency)} over budget`
                        : `${formatMoney(remaining, currency)} remaining`}
                    </span>
                    <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
                      ·
                    </span>
                    <button
                      type="button"
                      onClick={openBudgetEditor}
                      className="font-mono text-zinc-500 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:decoration-zinc-700 dark:hover:text-zinc-200"
                    >
                      {formatMoney(monthlyBudget, currency)} budget
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={openBudgetEditor}
                    className="text-accent font-medium transition-opacity hover:opacity-80"
                  >
                    + Set monthly budget
                  </button>
                )}
              </div>
            ) : (
              <form onSubmit={handleSaveBudget} className="mt-3 flex max-w-xs items-center gap-2">
                <input
                  type="number"
                  min="0"
                  step="any"
                  autoFocus
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  placeholder={`Budget (${currency === "INR" ? "₹" : "$"})`}
                  className="min-h-[38px] min-w-0 flex-1 rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3 font-mono text-xs text-zinc-900 tabular-nums focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  aria-label="Save budget"
                  className="bg-accent flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl text-white transition-transform active:scale-95"
                >
                  <Check className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingBudget(false)}
                  aria-label="Cancel budget edit"
                  className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAdd}
            className="bg-accent inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-all active:scale-[0.98] whitespace-nowrap shrink-0 sm:w-auto"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
            Add Expense
          </button>
        </div>

        {/* Single Clean Spending Progress Bar */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Monthly budget progress</span>
            <span className="font-mono font-medium tabular-nums">
              {hasBudget ? `${progressPercent}%` : "No budget set"}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isOverBudget
                  ? "bg-rose-500"
                  : progressPercent >= 80
                    ? "bg-amber-500"
                    : "bg-accent"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Recent Transactions or Calm Empty State */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Recent Transactions
          </h2>
          {expenses.length > 0 && (
            <button
              type="button"
              onClick={onViewTransactions}
              className="text-accent inline-flex items-center gap-1 text-xs font-semibold transition-opacity hover:opacity-80"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-10 text-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 88 64"
              className="mx-auto h-14 w-20 text-zinc-300 dark:text-zinc-700"
              fill="none"
            >
              <rect
                x="6"
                y="12"
                width="76"
                height="44"
                rx="10"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M6 25h76"
                stroke="currentColor"
                strokeWidth="2"
              />
              <rect
                x="16"
                y="34"
                width="24"
                height="5"
                rx="2.5"
                fill="currentColor"
                opacity="0.45"
              />
              <circle cx="67" cy="39" r="5" fill="var(--accent)" opacity="0.88" />
            </svg>
            <p className="mt-4 font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Your ledger is ready
            </p>
            <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              Add an expense manually or paste a UPI/bank SMS to track your spending in real time.
            </p>
            <button
              type="button"
              onClick={onOpenAdd}
              className="mt-5 inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-zinc-200 bg-[#FAF9F6] px-4 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              <Plus className="text-accent h-3.5 w-3.5 stroke-[2.2]" />
              Add your first expense
            </button>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-zinc-100 dark:divide-zinc-800">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <CategoryIconTile category={tx.category} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                      {tx.merchant}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {tx.category} · {tx.date}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-sm font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                    {formatMoney(tx.amount, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditExpense(tx)}
                    aria-label={`Edit ${tx.merchant}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
