# ClearSpend — Personal Expense & Subscription Tracker (PWA)

ClearSpend is a Play Store-ready Progressive Web App (PWA) for fast expense logging, bank/UPI SMS parsing, monthly budget tracking, and recurring subscription management—built to work 100% locally and offline.

## Key Features

1. **Manual & Bank/UPI SMS Expense Parser**
   - Add expenses manually or paste bank/UPI debit SMS alerts to extract merchant, amount, and category on-device (`src/lib/spendEngine.ts`).
2. **Monthly Budget & Category Breakdown**
   - Track monthly spending against a customizable budget, filter expenses by category or keyword, and export clean CSV reports.
3. **Subscription Manager**
   - Track monthly and yearly recurring plans, flag plans to cancel, or pause subscriptions.
4. **Backup, Restore & Privacy**
   - Download and restore full `.json` backups from Settings, erase all local data anytime, and view the built-in Privacy Policy (`/privacy.html`).
5. **Installable PWA + Google Play Store (TWA) Ready**
   - Configured with `vite-plugin-pwa`, offline Workbox caching, 192px/512px/maskable PNG icons, iOS `apple-touch-icon.png`, `/.well-known/assetlinks.json`, and an in-app install prompt.

## Google Play Store Publishing Guide (Trusted Web Activity)

1. **Deploy to a Public HTTPS Domain**: Push to GitHub and deploy on [Vercel](https://vercel.com) (`npm run build`, output `dist`).
2. **Generate Signed Android `.aab` Package**:
   - Open [PWABuilder](https://www.pwabuilder.com/) (or use `@bubblewrap/cli`), enter your live HTTPS URL, set Package ID to `app.clearspend.twa`, and download the Android `.aab` bundle + signing key details.
3. **Verify Domain Ownership (Remove Browser Address Bar)**:
   - Copy the **SHA-256 certificate fingerprint** from PWABuilder / Google Play Console (*Setup → App signing*) into `public/.well-known/assetlinks.json` and redeploy.
4. **Complete Google Play Console Listing**:
   - **Privacy Policy URL**: `https://<your-domain>/privacy.html`
   - **Data Safety**: Select **No** for data collected and **No** for data shared (all expenses and backups stay strictly on-device).
   - **Store Assets**: Upload app icon (`public/pwa-512x512.png`), mobile/tablet screenshots, and complete the 14-day closed test if using a new personal Play Console account.
