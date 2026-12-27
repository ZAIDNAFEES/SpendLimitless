import { Download, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { CATEGORY_COLORS, formatMoney } from "../lib/spendEngine";
import type { CurrencyCode, ExpenseCategory, ExpenseEntry } from "../types/clearspend";
import { CategoryIconTile } from "./CategoryBadgeIcon";

interface TransactionsViewProps {
  currency: CurrencyCode;
  expenses: ExpenseEntry[];
  onEditExpense: (expense: ExpenseEntry) => void;
  onDeleteExpense: (id: string) => void;
  onOpenAdd: () => void;
}

const CATEGORIES: Array<"All" | ExpenseCategory> = [
  "All",
  "Food & Dining",
  "Transport",
  "Subscriptions",
  "Bills & Utilities",
  "Shopping",
  "Health & Fitness",
  "Other",
];

export function TransactionsView({
  currency,
  expenses,
  onEditExpense,
  onDeleteExpense,
  onOpenAdd,
}: TransactionsViewProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<"All" | ExpenseCategory>("All");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...expenses]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((item) => {
        if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
        if (!q) return true;
        return (
          item.merchant.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.note.toLowerCase().includes(q)
        );
      });
  }, [expenses, query, selectedCategory]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, item) => sum + item.amount, 0),
    [filtered]
  );

  const totalAllExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const categoryBreakdown = useMemo(() => {
    const map = new Map<ExpenseCategory, number>();
    for (const item of expenses) {
      map.set(item.category, (map.get(item.category) ?? 0) + item.amount);
    }
    return Array.from(map.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        share: totalAllExpenses > 0 ? Math.round((amount / totalAllExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, totalAllExpenses]);

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      "Date",
      "Merchant",
      "Category",
      "Amount",
      "Currency",
      "Recurring",
      "Source",
      "Note",
    ];
    const rows = filtered.map((e) => [
      e.date,
      `"${e.merchant.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      String(e.amount),
      currency,
      e.isRecurring ? "Yes" : "No",
      `"${e.source}"`,
      `"${e.note.replace(/"/g, '""')}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clearspend-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Category Breakdown */}
      {expenses.length > 0 && (
        <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Spending by Category
            </h2>
            <span className="font-mono text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
              {formatMoney(totalAllExpenses, currency)} total
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {categoryBreakdown.map((cat) => {
              const isSelected = selectedCategory === cat.category;
              return (
                <button
                  key={cat.category}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) =>
                      prev === cat.category ? "All" : cat.category
                    )
                  }
                  className={`space-y-2 rounded-xl p-2.5 text-left transition-colors ${
                    isSelected
                      ? "bg-accent-soft"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      <CategoryIconTile category={cat.category} size="sm" />
                      <span
                        className={`truncate font-medium ${
                          isSelected
                            ? "text-accent"
                            : "text-zinc-800 dark:text-zinc-200"
                        }`}
                      >
                        {cat.category}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                      {formatMoney(cat.amount, currency)} · {cat.share}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.max(3, cat.share)}%`,
                        backgroundColor: CATEGORY_COLORS[cat.category],
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Category Filter & Export Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search merchant or note..."
              className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] pr-3.5 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as "All" | ExpenseCategory)}
            aria-label="Filter by category"
            className="min-h-[44px] rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-sm text-zinc-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:focus:bg-zinc-900"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onOpenAdd}
            className="bg-accent inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-all active:scale-[0.98] sm:flex-initial"
          >
            <Plus className="h-4 w-4 stroke-[2.2]" />
            Add
          </button>
        </div>
      </div>

      {/* Transactions List */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3.5 dark:border-zinc-800">
          <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            {filtered.length} {filtered.length === 1 ? "transaction" : "transactions"}
          </span>
          <span className="font-mono text-xs font-semibold text-zinc-800 tabular-nums dark:text-zinc-200">
            {formatMoney(filteredTotal, currency)}
          </span>
        </div>

        {expenses.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No transactions recorded yet
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Add an expense manually or parse a bank/UPI SMS to get started.
            </p>
            <button
              type="button"
              onClick={onOpenAdd}
              className="bg-accent mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold text-white transition-colors"
            >
              <Plus className="h-4 w-4 stroke-[2.2]" />
              Add Expense
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              No matching transactions
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Clear your search or choose another category.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {filtered.map((item) => {
              const isConfirming = confirmDeleteId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-50/70 sm:px-5 dark:hover:bg-zinc-800/30"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <CategoryIconTile category={item.category} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {item.merchant}
                      </div>
                      <div className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                        {item.category} · {item.date}
                        {item.isRecurring ? " · Recurring" : ""}
                      </div>
                      {item.note && (
                        <div className="mt-0.5 truncate text-xs text-zinc-400 dark:text-zinc-500">
                          {item.note}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="mr-1 font-mono text-sm font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
                      {formatMoney(item.amount, currency)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onEditExpense(item)}
                      aria-label={`Edit ${item.merchant}`}
                      className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="min-h-[36px] rounded-lg border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteExpense(item.id);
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
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete ${item.merchant}`}
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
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
