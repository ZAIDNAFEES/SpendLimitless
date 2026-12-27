import {
  Check,
  Copy,
  Database,
  FileText,
  Lock,
  Scale,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

type LegalTab = "safety" | "privacy" | "terms" | "delete";

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearAllData: () => void;
  initialTab?: LegalTab;
}

const SUPPORT_EMAIL = "swapskillceo@gmail.com";

const TABS: Array<{ id: LegalTab; label: string }> = [
  { id: "safety", label: "Safety" },
  { id: "privacy", label: "Privacy" },
  { id: "terms", label: "Terms" },
  { id: "delete", label: "Delete" },
];

export function PrivacyModal({
  isOpen,
  onClose,
  onClearAllData,
  initialTab = "safety",
}: PrivacyModalProps) {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);
  const [erasedDone, setErasedDone] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setCopiedEmail(false);
    setConfirmErase(false);
    setErasedDone(false);
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/40 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="animate-modal-rise flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-3xl border border-zinc-200 bg-white sm:max-w-lg sm:rounded-2xl dark:border-zinc-800 dark:bg-zinc-900">
        {/* Top Header */}
        <div className="shrink-0 border-b border-zinc-100 px-5 pt-3 pb-4 sm:px-6 sm:pt-5 dark:border-zinc-800">
          <div
            aria-hidden="true"
            className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-200 sm:hidden dark:bg-zinc-700"
          />

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="bg-accent-soft text-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                <ShieldCheck className="h-4 w-4 stroke-[1.9]" />
              </div>
              <div>
                <h2
                  id="privacy-modal-title"
                  className="font-display text-base font-semibold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-100"
                >
                  Privacy, Terms &amp; Data Safety
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  ClearSpend · Local-First Personal Finance Ledger
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Privacy & Legal"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Segmented Tabs — 100% In-App */}
          <div
            role="tablist"
            aria-label="Legal sections"
            className="mt-4 grid grid-cols-4 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-800/80"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[36px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                    selected
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-zinc-100"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 text-xs leading-relaxed text-zinc-600 no-scrollbar sm:px-6 dark:text-zinc-400">
          {activeTab === "safety" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-200/80 bg-[#FAF9F6] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                  <Lock className="text-accent h-3.5 w-3.5 shrink-0" />
                  <span>No Data Collected or Shared</span>
                </div>
                <p className="mt-1.5">
                  ClearSpend stores your expenses, subscriptions, monthly budget, and theme
                  preferences exclusively on your device. Nothing is uploaded, synced, or sold to
                  external servers.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    No SMS Permission
                  </div>
                  <p className="mt-1 text-[11px]">
                    Pasted UPI/bank alerts are parsed locally. Zero background{" "}
                    <code className="font-mono">READ_SMS</code> access.
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Zero Background Access
                  </div>
                  <p className="mt-1 text-[11px]">
                    No location, contacts, camera, microphone, or call-log permissions requested.
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    No Third-Party Trackers
                  </div>
                  <p className="mt-1 text-[11px]">
                    No hidden analytics SDKs, marketing pixels, or behavioral profiling scripts.
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200/80 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                    Full User Ownership
                  </div>
                  <p className="mt-1 text-[11px]">
                    Export CSV reports, backup/restore JSON files, or wipe all data anytime.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 rounded-xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                <p>
                  <strong className="text-zinc-900 dark:text-zinc-100">
                    Personal Ledger Notice:
                  </strong>{" "}
                  ClearSpend is an offline personal budgeting utility—not a bank, lender, payment
                  processor, or licensed financial advisor. It never connects to bank APIs or moves
                  real money.
                </p>
                <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
                  <div>
                    <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                      Developer Support
                    </span>
                    <span className="font-mono text-[11px] font-medium text-zinc-900 dark:text-zinc-100">
                      {SUPPORT_EMAIL}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-[#FAF9F6] px-2.5 text-[11px] font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-[#FAF9F6] px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                  <FileText className="text-accent h-3.5 w-3.5 shrink-0" />
                  <span>Privacy Policy</span>
                </div>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Effective Dec 27, 2026
                </span>
              </div>

              <div className="space-y-3">
                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    1. Information You Enter &amp; On-Device Storage
                  </h3>
                  <p className="mt-1">
                    Expenses, subscriptions, monthly budgets, currency selections, and theme
                    settings are saved strictly on your device using browser/app local storage (
                    <code className="font-mono">localStorage</code>). ClearSpend has no user
                    accounts or cloud databases.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    2. On-Device SMS Text Parsing
                  </h3>
                  <p className="mt-1">
                    Bank or UPI SMS messages you manually paste into ClearSpend are parsed locally
                    inside the app using deterministic pattern matching. Pasted messages are never
                    transmitted over the network.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    3. Permissions &amp; Restricted Access
                  </h3>
                  <p className="mt-1">
                    ClearSpend does not request <code className="font-mono">READ_SMS</code>,{" "}
                    <code className="font-mono">RECEIVE_SMS</code>, Location, Contacts, Camera,
                    Microphone, or Call Log permissions.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    4. Third-Party Services &amp; Monetization Transparency
                  </h3>
                  <p className="mt-1">
                    ClearSpend does not sell your personal financial records and embeds no
                    third-party behavioral trackers. Static app assets are cached offline via
                    Service Worker. Any future optional paid upgrade or billing integration (such as
                    Google Play Billing) will be governed by Google Play&apos;s secure payment
                    infrastructure without exposing your ledger entries.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    5. Retention, Backup &amp; Deletion
                  </h3>
                  <p className="mt-1">
                    Your records remain only on your device until you export, overwrite, or delete
                    them. You may wipe all data instantly under the <strong>Delete</strong> tab or{" "}
                    <em>Settings → Clear All Saved Data</em>.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    6. Children&apos;s Privacy &amp; Contact
                  </h3>
                  <p className="mt-1">
                    ClearSpend is not directed to children under 13. Privacy inquiries may be sent
                    to <span className="font-mono text-zinc-800 dark:text-zinc-200">{SUPPORT_EMAIL}</span>.
                  </p>
                </section>
              </div>
            </div>
          )}

          {activeTab === "terms" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 bg-[#FAF9F6] px-3.5 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                  <Scale className="text-accent h-3.5 w-3.5 shrink-0" />
                  <span>Terms of Use</span>
                </div>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Effective Dec 27, 2026
                </span>
              </div>

              <div className="space-y-3">
                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    1. Personal Ledger Utility Only
                  </h3>
                  <p className="mt-1">
                    By using ClearSpend, you acknowledge that the app is a personal expense-tracking
                    and subscription-management utility. ClearSpend does not provide banking,
                    lending, investment, legal, or tax advice.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    2. Accuracy &amp; User Verification
                  </h3>
                  <p className="mt-1">
                    When pasting bank or UPI alert text into the SMS parser, you are responsible for
                    reviewing and verifying the extracted amount, merchant, and category before
                    saving entries to your ledger.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    3. Local Data &amp; Backups
                  </h3>
                  <p className="mt-1">
                    Because all records live locally on your device without cloud sync, clearing
                    app/browser storage or uninstalling the app permanently removes your data. Use{" "}
                    <em>Settings → Backup Data</em> regularly to save a JSON backup.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    4. License &amp; Acceptable Use
                  </h3>
                  <p className="mt-1">
                    You are granted a personal, non-exclusive, revocable license to use ClearSpend in
                    compliance with applicable laws and Google Play terms. Reverse-engineering,
                    redistribution without permission, or unlawful use is prohibited.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">
                    5. Limitation of Liability
                  </h3>
                  <p className="mt-1">
                    ClearSpend is provided &ldquo;as is&rdquo; without warranties of any kind. To
                    the fullest extent permitted by law, the developer is not liable for indirect or
                    incidental damages arising from device data loss or reliance on manual entries.
                  </p>
                </section>

                <section>
                  <h3 className="font-semibold text-zinc-900 dark:text-zinc-100">6. Contact</h3>
                  <p className="mt-1">
                    Support and legal questions:{" "}
                    <span className="font-mono text-zinc-800 dark:text-zinc-200">{SUPPORT_EMAIL}</span>
                  </p>
                </section>
              </div>
            </div>
          )}

          {activeTab === "delete" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-200/80 bg-[#FAF9F6] p-3.5 dark:border-zinc-800 dark:bg-zinc-950">
                <div className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
                  <Database className="text-accent h-3.5 w-3.5 shrink-0" />
                  <span>Zero Cloud Records</span>
                </div>
                <p className="mt-1.5">
                  ClearSpend creates no accounts and stores no data on remote servers. All data
                  lives strictly inside this device and can be wiped immediately below.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Instant In-App Erase
                </div>
                <p className="mt-1">
                  Permanently delete all saved transactions, subscriptions, and your monthly budget
                  right now.
                </p>

                <div className="mt-3">
                  {erasedDone ? (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
                      All local expenses, subscriptions, and budget data have been permanently
                      erased.
                    </div>
                  ) : !confirmErase ? (
                    <button
                      type="button"
                      onClick={() => setConfirmErase(true)}
                      className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 px-4 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/60"
                    >
                      <Trash2 className="h-4 w-4" />
                      Clear All Saved Data Now
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 dark:border-rose-900/60 dark:bg-rose-950/40">
                      <span className="flex-1 text-xs font-medium text-rose-700 dark:text-rose-300">
                        Confirm permanent erase?
                      </span>
                      <button
                        type="button"
                        onClick={() => setConfirmErase(false)}
                        className="min-h-[36px] rounded-lg bg-white px-3 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClearAllData();
                          setConfirmErase(false);
                          setErasedDone(true);
                        }}
                        className="min-h-[36px] rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white hover:bg-rose-700"
                      >
                        Delete All
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-zinc-200/80 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                  Other Deletion Options
                </div>
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>
                    <strong>Single Items:</strong> Delete individual expenses in{" "}
                    <em>Transactions</em> or plans in <em>Subscriptions</em> using the trash icon.
                  </li>
                  <li>
                    <strong>Uninstall / Storage Reset:</strong> Uninstalling ClearSpend or clearing
                    app storage in Android Settings removes all locally stored records permanently.
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-zinc-100 bg-white px-5 py-3.5 sm:px-6 dark:border-zinc-800 dark:bg-zinc-900">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Package: <code className="font-mono">app.clearspend.twa</code>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="bg-accent min-h-[40px] rounded-xl px-5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
