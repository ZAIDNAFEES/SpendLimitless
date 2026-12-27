import { Check, MessageSquareText, Pencil, PenLine, Receipt, Trash2, X } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { formatMoney, parseExpenseTextLocally } from "../lib/spendEngine";
import type {
  CurrencyCode,
  ExpenseCategory,
  ExpenseEntry,
  ParsedTransactionDraft,
} from "../types/clearspend";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  editingExpense: ExpenseEntry | null;
  onAddExpenses: (entries: ExpenseEntry[]) => void;
  onUpdateExpense: (entry: ExpenseEntry) => void;
}

const CATEGORIES: ExpenseCategory[] = [
  "Food & Dining",
  "Transport",
  "Subscriptions",
  "Bills & Utilities",
  "Shopping",
  "Health & Fitness",
  "Other",
];

export function ExpenseModal({
  isOpen,
  onClose,
  currency,
  editingExpense,
  onAddExpenses,
  onUpdateExpense,
}: ExpenseModalProps) {
  const [mode, setMode] = useState<"manual" | "sms">("manual");

  // Manual / Edit state
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Food & Dining");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [manualError, setManualError] = useState<string | null>(null);

  // SMS / Text Parser state
  const [rawText, setRawText] = useState("");
  const [drafts, setDrafts] = useState<ParsedTransactionDraft[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingExpense) {
      setMode("manual");
      setMerchant(editingExpense.merchant);
      setAmount(String(editingExpense.amount));
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setNote(editingExpense.note);
      setIsRecurring(editingExpense.isRecurring);
    } else {
      setMerchant("");
      setAmount("");
      setCategory("Food & Dining");
      setDate(new Date().toISOString().slice(0, 10));
      setNote("");
      setIsRecurring(false);
    }
    setManualError(null);
    setRawText("");
    setDrafts([]);
    setParseError(null);
  }, [editingExpense, isOpen]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    setManualError(null);

    const parsedAmount = Math.round(Number(amount) * 100) / 100;
    if (!merchant.trim()) {
      setManualError("Enter a merchant or description.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setManualError("Enter a valid positive amount.");
      return;
    }

    if (editingExpense) {
      onUpdateExpense({
        ...editingExpense,
        merchant: merchant.trim(),
        amount: parsedAmount,
        category,
        date: date || editingExpense.date,
        isRecurring,
        note: note.trim(),
      });
    } else {
      onAddExpenses([
        {
          id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          merchant: merchant.trim(),
          amount: parsedAmount,
          category,
          date: date || new Date().toISOString().slice(0, 10),
          isRecurring,
          note: note.trim(),
          source: "Manual",
        },
      ]);
    }

    onClose();
  };

  const handleLocalParse = () => {
    setParseError(null);
    if (!rawText.trim()) {
      setParseError("Paste a bank/UPI SMS or expense text first.");
      return;
    }
    const extracted = parseExpenseTextLocally(rawText);
    if (extracted.length === 0) {
      setParseError(
        "No valid expense amounts could be matched. Check the amount format or enter it manually."
      );
      return;
    }
    setDrafts(extracted);
  };

  const handleDraftChange = <K extends keyof ParsedTransactionDraft>(
    index: number,
    key: K,
    value: ParsedTransactionDraft[K]
  ) => {
    setDrafts((prev) => prev.map((d, i) => (i === index ? { ...d, [key]: value } : d)));
  };

  const handleSaveDrafts = () => {
    const valid = drafts.filter(
      (d) => d.merchant.trim().length > 0 && Number.isFinite(d.amount) && d.amount > 0
    );
    if (valid.length === 0) {
      setParseError("Keep at least one valid expense with a merchant and positive amount.");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    onAddExpenses(
      valid.map((d, idx) => ({
        id: `exp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
        merchant: d.merchant.trim(),
        amount: Math.round(d.amount * 100) / 100,
        category: d.category,
        date: today,
        isRecurring: d.isRecurring,
        note: d.note.trim(),
        source: "SMS Parser",
      }))
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="expense-modal-title"
    >
      <div className="animate-modal-rise max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 no-scrollbar sm:max-w-lg sm:rounded-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700"
        />
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-accent-soft text-accent flex h-9 w-9 items-center justify-center rounded-xl">
              {editingExpense ? (
                <Pencil className="h-4 w-4 stroke-[1.9]" />
              ) : (
                <Receipt className="h-4 w-4 stroke-[1.9]" />
              )}
            </div>
            <h2
              id="expense-modal-title"
              className="font-display text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              {editingExpense ? "Edit Expense" : "Add Expense"}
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

        {!editingExpense && (
          <div className="mt-4 grid grid-cols-2 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              type="button"
              onClick={() => setMode("manual")}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === "manual"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <PenLine className="h-3.5 w-3.5" />
              Manual Entry
            </button>
            <button
              type="button"
              onClick={() => setMode("sms")}
              className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors ${
                mode === "sms"
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              Paste SMS / Text
            </button>
          </div>
        )}

        {mode === "manual" ? (
          <form onSubmit={handleManualSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Merchant or Title
                </label>
                <input
                  type="text"
                  required
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  placeholder="Enter merchant name"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Amount ({currency === "INR" ? "₹" : "$"})
                </label>
                <input
                  type="number"
                  required
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 font-mono text-sm font-medium text-zinc-900 tabular-nums placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
                />
              </div>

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
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-sm text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Optional note"
                  className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
                />
              </div>
            </div>

            <label className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 py-2 dark:border-zinc-800 dark:bg-zinc-950">
              <span className="text-sm text-zinc-800 dark:text-zinc-200">
                Recurring expense
              </span>
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
              />
            </label>

            {manualError && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                {manualError}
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
                {editingExpense ? "Save Changes" : "Save Expense"}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Bank / UPI SMS or Expense Text
              </label>
              <textarea
                rows={3}
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value);
                  if (parseError) setParseError(null);
                }}
                placeholder="Paste a bank debit SMS, UPI alert, or type your expenses..."
                className="w-full rounded-xl border border-zinc-200 bg-[#FAF9F6] p-3.5 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
              />
            </div>

            <button
              type="button"
              onClick={handleLocalParse}
              className="bg-accent inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold text-white transition-colors"
            >
              <MessageSquareText className="h-4 w-4" />
              Extract Expenses
            </button>

            {parseError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300">
                {parseError}
              </div>
            )}

            {drafts.length > 0 && (
              <div className="space-y-3 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    Review Extracted Expenses
                  </span>
                  <span className="font-mono text-zinc-600 tabular-nums dark:text-zinc-400">
                    Total{" "}
                    {formatMoney(
                      drafts.reduce((s, d) => s + (Number(d.amount) || 0), 0),
                      currency
                    )}
                  </span>
                </div>

                {drafts.map((draft, idx) => (
                  <div
                    key={`${idx}-${draft.merchant}`}
                    className="space-y-2.5 rounded-xl border border-zinc-200 bg-[#FAF9F6] p-3 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={draft.merchant}
                        onChange={(e) => handleDraftChange(idx, "merchant", e.target.value)}
                        aria-label="Parsed merchant"
                        className="min-h-[38px] min-w-0 flex-1 rounded-lg border border-zinc-200 bg-white px-2.5 text-sm font-medium text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                      />
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        value={draft.amount}
                        onChange={(e) =>
                          handleDraftChange(idx, "amount", Number(e.target.value) || 0)
                        }
                        aria-label="Parsed amount"
                        className="min-h-[38px] w-24 rounded-lg border border-zinc-200 bg-white px-2.5 font-mono text-sm font-medium text-zinc-900 tabular-nums dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                      />
                      <button
                        type="button"
                        onClick={() => setDrafts((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Discard parsed row"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={draft.category}
                        onChange={(e) =>
                          handleDraftChange(idx, "category", e.target.value as ExpenseCategory)
                        }
                        aria-label="Parsed category"
                        className="min-h-[36px] rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                      <label className="flex cursor-pointer items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                        <input
                          type="checkbox"
                          checked={draft.isRecurring}
                          onChange={(e) =>
                            handleDraftChange(idx, "isRecurring", e.target.checked)
                          }
                          className="h-3.5 w-3.5 rounded border-zinc-300 text-indigo-600"
                        />
                        Recurring
                      </label>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={handleSaveDrafts}
                  className="bg-accent inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-4 text-sm font-semibold text-white transition-colors"
                >
                  <Check className="h-4 w-4" />
                  Save {drafts.length} {drafts.length === 1 ? "Expense" : "Expenses"}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
