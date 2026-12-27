import type {
  CurrencyCode,
  ExpenseCategory,
  ParsedTransactionDraft,
} from "../types/clearspend";

const CATEGORY_RULES: Array<{
  category: ExpenseCategory;
  keywords: string[];
  recurring?: boolean;
}> = [
  {
    category: "Subscriptions",
    recurring: true,
    keywords: [
      "netflix",
      "spotify",
      "prime",
      "youtube",
      "hotstar",
      "disney",
      "apple",
      "icloud",
      "google one",
      "chatgpt",
      "openai",
      "notion",
      "figma",
      "adobe",
      "canva",
      "subscription",
      "membership",
      "vercel",
      "aws",
    ],
  },
  {
    category: "Food & Dining",
    keywords: [
      "zomato",
      "swiggy",
      "uber eats",
      "doordash",
      "starbucks",
      "coffee",
      "cafe",
      "lunch",
      "dinner",
      "breakfast",
      "restaurant",
      "pizza",
      "burger",
      "groceries",
      "blinkit",
      "zepto",
      "instamart",
      "bigbasket",
      "food",
      "tea",
      "chai",
      "bakery",
      "kitchen",
    ],
  },
  {
    category: "Transport",
    keywords: [
      "uber",
      "ola",
      "rapido",
      "lyft",
      "metro",
      "fuel",
      "petrol",
      "diesel",
      "flight",
      "train",
      "irctc",
      "cab",
      "auto",
      "parking",
      "toll",
      "airport",
      "bus",
      "indigo",
      "shell",
    ],
  },
  {
    category: "Bills & Utilities",
    recurring: true,
    keywords: [
      "electricity",
      "water",
      "gas",
      "wifi",
      "broadband",
      "airtel",
      "jio",
      "verizon",
      "at&t",
      "rent",
      "maintenance",
      "recharge",
      "mobile bill",
      "postpaid",
      "bill",
      "insurance",
      "bescom",
      "tatapower",
    ],
  },
  {
    category: "Health & Fitness",
    keywords: [
      "gym",
      "cult",
      "fitness",
      "pharmacy",
      "medplus",
      "apollo",
      "doctor",
      "clinic",
      "medicine",
      "health",
      "protein",
      "dental",
      "hospital",
    ],
  },
  {
    category: "Shopping",
    keywords: [
      "amazon",
      "flipkart",
      "myntra",
      "ajio",
      "zara",
      "uniqlo",
      "nike",
      "target",
      "walmart",
      "mall",
      "electronics",
      "clothes",
      "shoes",
      "shopping",
      "nykaa",
      "meesho",
    ],
  },
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  "Food & Dining": "#4F46E5",
  Transport: "#0284C7",
  Subscriptions: "#7C3AED",
  "Bills & Utilities": "#0D9488",
  Shopping: "#D97706",
  "Health & Fitness": "#059669",
  Other: "#64748B",
};

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.abs(safe % 1) > 0.001;
  const rounded = Math.round(safe * 100) / 100;
  if (currency === "INR") {
    return `₹${rounded.toLocaleString("en-IN", {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2,
    })}`;
  }
  return `$${rounded.toLocaleString("en-US", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

function detectCategoryAndRecurring(chunk: string): {
  category: ExpenseCategory;
  isRecurring: boolean;
} {
  const lower = chunk.toLowerCase();
  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return {
        category: rule.category,
        isRecurring: Boolean(
          rule.recurring || /\b(monthly|yearly|plan|renewal|emi|sub|autopay)\b/i.test(lower)
        ),
      };
    }
  }
  return {
    category: "Other",
    isRecurring: /\b(monthly|subscription|plan|recurring|autopay)\b/i.test(lower),
  };
}

function cleanMerchantName(rawChunk: string, matchedAmountToken: string): string {
  // Check VPA / UPI handle first (e.g. "to VPA zomato@okhdfcbank" or "to merchant@upi")
  const vpaMatch = rawChunk.match(/\b([a-zA-Z0-9._-]{2,30})@[a-zA-Z0-9._-]+\b/);
  if (vpaMatch?.[1]) {
    const handle = vpaMatch[1].replace(/[._-]+/g, " ").trim();
    if (handle.length >= 2) {
      return handle
        .split(/\s+/)
        .slice(0, 3)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }

  // Check SMS "at <Merchant>" or "to <Merchant>"
  const smsMerchant = rawChunk.match(
    /\b(?:at|to|via|for)\s+(?:vpa\s+)?([A-Za-z0-9&._-]{2,26}(?:\s+[A-Za-z0-9&._-]{2,18})?)/i
  );
  if (smsMerchant?.[1]) {
    const candidate = smsMerchant[1]
      .replace(
        /\b(from|account|a\/c|card|upi|bank|rs|inr|usd|debited|paid|spent|vpa|ref|utr|on|info)\b/gi,
        ""
      )
      .trim();
    if (candidate.length >= 2 && !/^\d+$/.test(candidate)) {
      return candidate
        .split(/\s+/)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
    }
  }

  const stripped = rawChunk
    .replace(matchedAmountToken, " ")
    .replace(/\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b/g, " ")
    .replace(/\b(?:xx|x{2,}|\*{2,})\d+\b/gi, " ")
    .replace(
      /\b(paid|spent|bought|rs\.?|inr|usd|\$|₹|debited|credited|from|a\/c|acct|account|for|on|at|to|via|upi|card|monthly|subscription|ref|no|utr|txn|avl|bal|balance)\b/gi,
      " "
    )
    .replace(/[^a-zA-Z0-9\s&.-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!stripped) return "Expense";
  return stripped
    .split(/\s+/)
    .slice(0, 3)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/**
 * Deterministic On-Device Regex Parser for UPI/Bank SMS alerts and expense text.
 * Strips dates, masked account numbers, and UTR/Ref numbers before extracting amounts.
 */
export function parseExpenseTextLocally(input: string): ParsedTransactionDraft[] {
  const clauses = input
    .split(/[\n;]+|\band\b/i)
    .map((c) => c.trim())
    .filter((c) => c.length >= 3);

  const drafts: ParsedTransactionDraft[] = [];

  for (const clause of clauses) {
    // Strip dates, masked account/card numbers, balances, and UTR/Ref numbers so they aren't misread as amounts
    const sanitized = clause
      .replace(/\b\d{1,2}[-/.]\d{1,2}[-/.]\d{2,4}\b/g, " ")
      .replace(/\b(?:xx|x{2,}|\*{2,})\d+\b/gi, " ")
      .replace(/\b(?:ref(?:\s*no)?|utr|txn(?:\s*id)?|upi\s*id)[:.\s#-]*[A-Za-z0-9]+/gi, " ")
      .replace(/\b(?:avl\.?\s*bal(?:ance)?|bal(?:ance)?)[:.\s]*(?:₹|rs\.?|inr|\$|usd)?\s*\d[\d,]*(?:\.\d{1,2})?/gi, " ");

    // Prefer explicit currency-prefixed amounts first; fall back to standalone numbers
    const currencyMatch = sanitized.match(
      /(?:₹|rs\.?|inr|\$|usd)\s*(\d[\d,]*(?:\.\d{1,2})?)/i
    );
    const fallbackMatch = !currencyMatch
      ? sanitized.match(/\b(\d[\d,]*(?:\.\d{1,2})?)\b/)
      : null;

    const amountMatch = currencyMatch ?? fallbackMatch;
    if (!amountMatch) continue;

    const numericValue = Number(amountMatch[1].replace(/,/g, ""));
    if (!Number.isFinite(numericValue) || numericValue <= 0 || numericValue > 10000000) {
      continue;
    }

    const merchant = cleanMerchantName(clause, amountMatch[0]);
    const { category, isRecurring } = detectCategoryAndRecurring(clause);

    drafts.push({
      merchant,
      amount: Math.round(numericValue * 100) / 100,
      category,
      isRecurring,
      note: clause.slice(0, 140),
    });
  }

  return drafts;
}
