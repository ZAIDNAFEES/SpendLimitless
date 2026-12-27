/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  CreditCard,
  LayoutDashboard,
  ListOrdered,
  Moon,
  Plus,
  Settings,
  Sun,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { BrandMark } from "./components/BrandMark";
import { DashboardView } from "./components/DashboardView";
import { ExpenseModal } from "./components/ExpenseModal";
import { OfflineIndicator, PWAInstallButton } from "./components/PWAInstallButton";
import { PrivacyModal } from "./components/PrivacyModal";
import { SettingsModal } from "./components/SettingsModal";
import { SubscriptionModal } from "./components/SubscriptionModal";
import { SubscriptionsView } from "./components/SubscriptionsView";
import { TransactionsView } from "./components/TransactionsView";
import { formatMoney } from "./lib/spendEngine";
import type {
  AccentTheme,
  CurrencyCode,
  ExpenseEntry,
  SubscriptionItem,
  SubscriptionStatus,
} from "./types/clearspend";

type AppTab = "dashboard" | "transactions" | "subscriptions";

const STORAGE_KEYS = {
  expenses: "clearspend_expenses_v1",
  subs: "clearspend_subs_v1",
  budget: "clearspend_budget_v1",
  currency: "clearspend_currency_v1",
  theme: "clearspend_theme_v1",
  accent: "clearspend_accent_v1",
  seedPurged: "clearspend_seed_purged_v2",
};

const LEGACY_SEED_EXPENSE_ID_RE = /^(?:demo-)?exp-[1-6]$/;
const LEGACY_SEED_SUB_ID_RE = /^(?:demo-)?sub-[1-5]$/;

function isConfirmedLegacySeedExpense(item: ExpenseEntry): boolean {
  return Boolean(item && typeof item.id === "string" && LEGACY_SEED_EXPENSE_ID_RE.test(item.id));
}

function isConfirmedLegacySeedSub(item: SubscriptionItem): boolean {
  return Boolean(item && typeof item.id === "string" && LEGACY_SEED_SUB_ID_RE.test(item.id));
}

function purgeLegacyAutoSeededStorage(): void {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem(STORAGE_KEYS.seedPurged) === "true") return;

    const rawExp = localStorage.getItem(STORAGE_KEYS.expenses);
    const parsedExp: ExpenseEntry[] = rawExp ? JSON.parse(rawExp) : [];
    const expList = Array.isArray(parsedExp) ? parsedExp : [];
    const realExp = expList.filter((item) => !isConfirmedLegacySeedExpense(item));
    const removedAnyExp = realExp.length !== expList.length;

    const rawSub = localStorage.getItem(STORAGE_KEYS.subs);
    const parsedSub: SubscriptionItem[] = rawSub ? JSON.parse(rawSub) : [];
    const subList = Array.isArray(parsedSub) ? parsedSub : [];
    const realSub = subList.filter((item) => !isConfirmedLegacySeedSub(item));
    const removedAnySub = realSub.length !== subList.length;

    if (removedAnyExp) {
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(realExp));
    }
    if (removedAnySub) {
      localStorage.setItem(STORAGE_KEYS.subs, JSON.stringify(realSub));
    }

    const hadDemoFlag = localStorage.getItem("clearspend_demo_mode_v1") === "true";
    const storedBudget = localStorage.getItem(STORAGE_KEYS.budget);
    const hadOnlyLegacyData = realExp.length === 0 && realSub.length === 0;
    if ((hadDemoFlag || ((removedAnyExp || removedAnySub) && hadOnlyLegacyData)) && storedBudget === "25000") {
      localStorage.removeItem(STORAGE_KEYS.budget);
    }

    localStorage.removeItem("clearspend_goal_v1");
    localStorage.removeItem("clearspend_demo_mode_v1");
    localStorage.setItem(STORAGE_KEYS.seedPurged, "true");
  } catch {
    // Ignore storage access/parse errors
  }
}

function loadJsonArray<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  useMemo(() => {
    purgeLegacyAutoSeededStorage();
  }, []);

  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseEntry | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<SubscriptionItem | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(STORAGE_KEYS.theme) === "dark";
  });

  const [accentTheme, setAccentTheme] = useState<AccentTheme>(() => {
    if (typeof window === "undefined") return "indigo";
    const raw = localStorage.getItem(STORAGE_KEYS.accent);
    return raw === "emerald" || raw === "cobalt" ? raw : "indigo";
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    if (typeof window === "undefined") return "INR";
    return localStorage.getItem(STORAGE_KEYS.currency) === "USD" ? "USD" : "INR";
  });

  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    const raw = Number(localStorage.getItem(STORAGE_KEYS.budget));
    return Number.isFinite(raw) && raw > 0 ? raw : 0;
  });

  const [expenses, setExpenses] = useState<ExpenseEntry[]>(() =>
    loadJsonArray<ExpenseEntry>(STORAGE_KEYS.expenses)
  );

  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(() =>
    loadJsonArray<SubscriptionItem>(STORAGE_KEYS.subs)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem(STORAGE_KEYS.theme, "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem(STORAGE_KEYS.theme, "light");
    }
  }, [darkMode]);

  useEffect(() => {
    const root = document.documentElement;
    if (accentTheme === "indigo") {
      delete root.dataset.accent;
    } else {
      root.dataset.accent = accentTheme;
    }
    try {
      localStorage.setItem(STORAGE_KEYS.accent, accentTheme);
    } catch {
      // Ignore storage issues
    }
  }, [accentTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.currency, currency);
      localStorage.setItem(STORAGE_KEYS.budget, String(monthlyBudget));
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
      localStorage.setItem(STORAGE_KEYS.subs, JSON.stringify(subscriptions));
    } catch {
      // Ignore storage quota issues
    }
  }, [currency, monthlyBudget, expenses, subscriptions]);

  const currentMonthKey = new Date().toISOString().slice(0, 7);

  const monthSpent = useMemo(
    () =>
      expenses
        .filter((item) => item.date.startsWith(currentMonthKey))
        .reduce((sum, item) => sum + item.amount, 0),
    [expenses, currentMonthKey]
  );

  const handleOpenAddExpense = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (entry: ExpenseEntry) => {
    setEditingExpense(entry);
    setExpenseModalOpen(true);
  };

  const handleAddExpenses = (newEntries: ExpenseEntry[]) => {
    setExpenses((prev) => [...newEntries, ...prev]);
  };

  const handleUpdateExpense = (updated: ExpenseEntry) => {
    setExpenses((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleSaveSubscription = (item: SubscriptionItem, isEdit: boolean) => {
    if (isEdit) {
      setSubscriptions((prev) => prev.map((s) => (s.id === item.id ? item : s)));
    } else {
      setSubscriptions((prev) => [item, ...prev]);
    }
  };

  const handleUpdateSubscriptionStatus = (id: string, status: SubscriptionStatus) => {
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  };

  const handleDeleteSubscription = (id: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleClearAllData = () => {
    setExpenses([]);
    setSubscriptions([]);
    setMonthlyBudget(0);
  };

  const handleExportBackup = () => {
    const payload = {
      app: "ClearSpend",
      version: 1,
      exportedAt: new Date().toISOString(),
      currency,
      monthlyBudget,
      accentTheme,
      expenses,
      subscriptions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `clearspend-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRestoreBackup = (
    rawData: unknown
  ): { ok: true; expensesCount: number; subsCount: number } | { ok: false; error: string } => {
    if (!rawData || typeof rawData !== "object") {
      return { ok: false, error: "Invalid backup file format." };
    }
    const obj = rawData as Record<string, unknown>;
    if (!Array.isArray(obj.expenses) || !Array.isArray(obj.subscriptions)) {
      return { ok: false, error: "Backup is missing expenses or subscriptions arrays." };
    }

    const validCategories = new Set([
      "Food & Dining",
      "Transport",
      "Subscriptions",
      "Bills & Utilities",
      "Shopping",
      "Health & Fitness",
      "Other",
    ]);
    const validStatuses = new Set(["Active", "Flagged to Cancel", "Paused"]);

    const restoredExpenses: ExpenseEntry[] = [];
    for (const item of obj.expenses) {
      if (!item || typeof item !== "object") continue;
      const rec = item as Record<string, unknown>;
      const id = typeof rec.id === "string" ? rec.id : "";
      const merchant = typeof rec.merchant === "string" ? rec.merchant.trim() : "";
      const amount = Number(rec.amount);
      const date = typeof rec.date === "string" ? rec.date : new Date().toISOString().slice(0, 10);
      const category =
        typeof rec.category === "string" && validCategories.has(rec.category)
          ? (rec.category as ExpenseEntry["category"])
          : "Other";
      if (!id || !merchant || !Number.isFinite(amount) || amount <= 0) continue;
      const entry: ExpenseEntry = {
        id,
        merchant,
        amount: Math.round(amount * 100) / 100,
        category,
        date,
        isRecurring: Boolean(rec.isRecurring),
        note: typeof rec.note === "string" ? rec.note : "",
        source:
          rec.source === "Manual" || rec.source === "SMS Parser" || rec.source === "On-Device Regex"
            ? rec.source
            : "Manual",
      };
      if (!isConfirmedLegacySeedExpense(entry)) {
        restoredExpenses.push(entry);
      }
    }

    const restoredSubs: SubscriptionItem[] = [];
    for (const item of obj.subscriptions) {
      if (!item || typeof item !== "object") continue;
      const rec = item as Record<string, unknown>;
      const id = typeof rec.id === "string" ? rec.id : "";
      const name = typeof rec.name === "string" ? rec.name.trim() : "";
      const monthlyAmount = Number(rec.monthlyAmount);
      const billingDay = Math.min(31, Math.max(1, Math.round(Number(rec.billingDay) || 1)));
      const category =
        typeof rec.category === "string" && validCategories.has(rec.category)
          ? (rec.category as SubscriptionItem["category"])
          : "Subscriptions";
      const status =
        typeof rec.status === "string" && validStatuses.has(rec.status)
          ? (rec.status as SubscriptionStatus)
          : "Active";
      if (!id || !name || !Number.isFinite(monthlyAmount) || monthlyAmount <= 0) continue;
      const sub: SubscriptionItem = {
        id,
        name,
        monthlyAmount: Math.round(monthlyAmount * 100) / 100,
        category,
        billingDay,
        status,
        usageNote: typeof rec.usageNote === "string" ? rec.usageNote : "",
      };
      if (!isConfirmedLegacySeedSub(sub)) {
        restoredSubs.push(sub);
      }
    }

    setExpenses(restoredExpenses);
    setSubscriptions(restoredSubs);

    const budgetNum = Number(obj.monthlyBudget);
    if (Number.isFinite(budgetNum) && budgetNum >= 0) {
      setMonthlyBudget(Math.round(budgetNum * 100) / 100);
    }
    if (obj.currency === "INR" || obj.currency === "USD") {
      setCurrency(obj.currency);
    }
    if (obj.accentTheme === "indigo" || obj.accentTheme === "emerald" || obj.accentTheme === "cobalt") {
      setAccentTheme(obj.accentTheme);
    }

    return {
      ok: true,
      expensesCount: restoredExpenses.length,
      subsCount: restoredSubs.length,
    };
  };

  const navItems: Array<{
    id: AppTab;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: "dashboard", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
    { id: "transactions", label: "Transactions", shortLabel: "Activity", icon: ListOrdered },
    { id: "subscriptions", label: "Subscriptions", shortLabel: "Plans", icon: CreditCard },
  ];

  const tabTitles: Record<AppTab, string> = {
    dashboard: "Dashboard",
    transactions: "Transactions",
    subscriptions: "Subscriptions",
  };

  return (
    <div className="flex min-h-screen w-full bg-[#FAF9F6] pb-20 text-zinc-900 lg:pb-0 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-zinc-200/80 bg-white lg:flex dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-16 items-center border-b border-zinc-100 px-5 dark:border-zinc-800">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab("dashboard");
            }}
            className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 dark:text-zinc-100"
          >
            <BrandMark size={28} />
            <span>ClearSpend</span>
          </a>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-zinc-600 hover:bg-zinc-100/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0 stroke-[1.8]" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-zinc-100 p-4 dark:border-zinc-800">
          <div className="mb-3 rounded-xl border border-zinc-100 bg-[#FAF9F6] p-3.5 dark:border-zinc-800/80 dark:bg-zinc-950">
            <div className="text-xs text-zinc-500 dark:text-zinc-400">This month</div>
            <div className="mt-0.5 font-mono text-base font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">
              {formatMoney(monthSpent, currency)}
            </div>
            <div className="mt-0.5 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
              {monthlyBudget > 0
                ? `of ${formatMoney(monthlyBudget, currency)} budget`
                : "No budget set"}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="flex min-h-[42px] flex-1 items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Settings className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Light mode" : "Dark mode"}
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 w-full items-center justify-between gap-3 border-b border-zinc-200/80 bg-white px-4 lg:h-16 lg:px-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="lg:hidden">
              <BrandMark size={24} />
            </div>
            <h1 className="truncate font-display text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {tabTitles[activeTab]}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block">
              <PWAInstallButton />
            </div>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 transition-colors hover:bg-zinc-50 lg:hidden dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <Settings className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleOpenAddExpense}
              className="bg-accent inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold text-white transition-all active:scale-[0.98] whitespace-nowrap shrink-0 sm:px-4"
            >
              <Plus className="h-4 w-4 stroke-[2.2]" />
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add Expense</span>
            </button>
          </div>
        </header>

        <main className="w-full flex-1 px-3.5 py-4 sm:mx-auto sm:max-w-4xl sm:px-6 sm:py-6 lg:px-8">
          {activeTab === "dashboard" && (
            <DashboardView
              currency={currency}
              monthlyBudget={monthlyBudget}
              setMonthlyBudget={setMonthlyBudget}
              expenses={expenses}
              onOpenAdd={handleOpenAddExpense}
              onEditExpense={handleOpenEditExpense}
              onViewTransactions={() => setActiveTab("transactions")}
            />
          )}

          {activeTab === "transactions" && (
            <TransactionsView
              currency={currency}
              expenses={expenses}
              onEditExpense={handleOpenEditExpense}
              onDeleteExpense={handleDeleteExpense}
              onOpenAdd={handleOpenAddExpense}
            />
          )}

          {activeTab === "subscriptions" && (
            <SubscriptionsView
              currency={currency}
              subscriptions={subscriptions}
              onAddNew={() => {
                setEditingSub(null);
                setSubModalOpen(true);
              }}
              onEdit={(item) => {
                setEditingSub(item);
                setSubModalOpen(true);
              }}
              onUpdateStatus={handleUpdateSubscriptionStatus}
              onDelete={handleDeleteSubscription}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-3 border-t border-zinc-200 bg-white/95 backdrop-blur-md lg:hidden dark:border-zinc-800 dark:bg-zinc-900/95"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-1 transition-all active:scale-95 ${
                active
                  ? "text-accent"
                  : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="bg-accent absolute top-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full"
                />
              )}
              <Icon className="h-5 w-5 stroke-[1.8]" />
              <span className="text-[11px] font-medium leading-none">{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals */}
      <ExpenseModal
        isOpen={expenseModalOpen}
        onClose={() => {
          setExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        currency={currency}
        editingExpense={editingExpense}
        onAddExpenses={handleAddExpenses}
        onUpdateExpense={handleUpdateExpense}
      />

      <SubscriptionModal
        isOpen={subModalOpen}
        onClose={() => {
          setSubModalOpen(false);
          setEditingSub(null);
        }}
        currency={currency}
        editingItem={editingSub}
        onSave={handleSaveSubscription}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        currency={currency}
        setCurrency={setCurrency}
        monthlyBudget={monthlyBudget}
        setMonthlyBudget={setMonthlyBudget}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        accentTheme={accentTheme}
        setAccentTheme={setAccentTheme}
        onExportBackup={handleExportBackup}
        onRestoreBackup={handleRestoreBackup}
        onOpenPrivacy={() => {
          setSettingsOpen(false);
          setPrivacyOpen(true);
        }}
        onClearAllData={handleClearAllData}
      />

      <PrivacyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        onClearAllData={handleClearAllData}
      />

      <OfflineIndicator />
    </div>
  );
}
