import {
  Check,
  Coins,
  Download,
  Moon,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import type { AccentTheme, CurrencyCode } from "../types/clearspend";
import { PWAInstallButton } from "./PWAInstallButton";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  monthlyBudget: number;
  setMonthlyBudget: (n: number) => void;
  darkMode: boolean;
  setDarkMode: (fn: (prev: boolean) => boolean) => void;
  accentTheme: AccentTheme;
  setAccentTheme: (t: AccentTheme) => void;
  onExportBackup: () => void;
  onRestoreBackup: (
    data: unknown
  ) => { ok: true; expensesCount: number; subsCount: number } | { ok: false; error: string };
  onOpenPrivacy: () => void;
  onClearAllData: () => void;
}

const ACCENT_OPTIONS: Array<{ id: AccentTheme; label: string; dotColor: string }> = [
  { id: "indigo", label: "Indigo", dotColor: "#4F46E5" },
  { id: "emerald", label: "Emerald", dotColor: "#059669" },
  { id: "cobalt", label: "Cobalt", dotColor: "#2563EB" },
];

export function SettingsModal({
  isOpen,
  onClose,
  currency,
  setCurrency,
  monthlyBudget,
  setMonthlyBudget,
  darkMode,
  setDarkMode,
  accentTheme,
  setAccentTheme,
  onExportBackup,
  onRestoreBackup,
  onOpenPrivacy,
  onClearAllData,
}: SettingsModalProps) {
  const [budgetDraft, setBudgetDraft] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const [backupStatus, setBackupStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setBudgetDraft(monthlyBudget > 0 ? String(monthlyBudget) : "");
    setConfirmClear(false);
    setBackupStatus(null);
  }, [isOpen, monthlyBudget]);

  if (!isOpen) return null;

  const handleRestoreFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBackupStatus(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const result = onRestoreBackup(parsed);
      if (result.ok) {
        setBackupStatus({
          type: "success",
          text: `Restored ${result.expensesCount} expenses and ${result.subsCount} subscriptions.`,
        });
      } else {
        setBackupStatus({ type: "error", text: result.error });
      }
    } catch {
      setBackupStatus({ type: "error", text: "Could not read backup file. Select a valid .json export." });
    }
  };

  const handleSaveBudget = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = budgetDraft.trim();
    if (cleaned === "") {
      setMonthlyBudget(0);
      onClose();
      return;
    }
    const parsed = Math.round(Number(cleaned) * 100) / 100;
    if (Number.isFinite(parsed) && parsed >= 0) {
      setMonthlyBudget(parsed);
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div className="animate-modal-rise max-h-[90vh] w-full overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 no-scrollbar sm:max-w-md sm:rounded-2xl sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700"
        />
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-accent-soft text-accent flex h-9 w-9 items-center justify-center rounded-xl">
              <SlidersHorizontal className="h-4 w-4 stroke-[1.9]" />
            </div>
            <h2
              id="settings-modal-title"
              className="font-display text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100"
            >
              Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSaveBudget} className="mt-5 space-y-5">
          {/* Currency & Appearance */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                <Coins className="h-3.5 w-3.5" />
                Currency
              </label>
              <div className="grid grid-cols-2 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800">
                {(["INR", "USD"] as CurrencyCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCurrency(code)}
                    className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                      currency === code
                        ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100"
                        : "text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    {code === "INR" ? "₹ INR" : "$ USD"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                {darkMode ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                Appearance
              </label>
              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                className="flex min-h-[46px] w-full items-center justify-between rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <span>{darkMode ? "Dark Mode" : "Light Mode"}</span>
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Accent Theme */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              <Palette className="h-3.5 w-3.5" />
              Accent Theme
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const selected = accentTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAccentTheme(opt.id)}
                    className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-all ${
                      selected
                        ? "border-zinc-900 bg-[#FAF9F6] text-zinc-900 dark:border-zinc-100 dark:bg-zinc-800 dark:text-zinc-100"
                        : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/60"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: opt.dotColor }}
                    >
                      {selected && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Monthly Budget */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Monthly Spending Budget ({currency === "INR" ? "₹" : "$"})
              </label>
              {budgetDraft !== "" && (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft("");
                    setMonthlyBudget(0);
                  }}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  Clear budget
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="number"
                min="0"
                step="any"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
                placeholder="Leave blank if unset"
                className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3.5 font-mono text-sm font-medium text-zinc-900 tabular-nums placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:bg-zinc-900"
              />
              <button
                type="submit"
                className="bg-accent min-h-[44px] rounded-xl px-4 text-xs font-semibold text-white transition-colors shrink-0"
              >
                Save
              </button>
            </div>
          </div>

          {/* Backup, Privacy & Data Reset */}
          <div className="space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onExportBackup();
                  setBackupStatus({ type: "success", text: "Backup JSON downloaded." });
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Download className="h-3.5 w-3.5" />
                Backup Data
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-[#FAF9F6] px-3 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                <Upload className="h-3.5 w-3.5" />
                Restore Data
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleRestoreFile}
                className="sr-only"
                aria-label="Restore backup JSON file"
              />
            </div>

            {backupStatus && (
              <p
                className={`rounded-xl border px-3 py-2 text-xs font-medium ${
                  backupStatus.type === "success"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                }`}
              >
                {backupStatus.text}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-zinc-700 hover:underline dark:text-zinc-300"
              >
                <ShieldCheck className="text-accent h-3.5 w-3.5" />
                <span>Privacy, Terms &amp; Data Safety</span>
              </button>
              <PWAInstallButton />
            </div>

            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Saved Data
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 dark:border-rose-900/60 dark:bg-rose-950/40">
                <span className="flex-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                  Erase all transactions, subscriptions, and budget?
                </span>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[36px] rounded-lg bg-white px-3 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setConfirmClear(false);
                    onClose();
                  }}
                  className="min-h-[36px] rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Delete All
                </button>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
