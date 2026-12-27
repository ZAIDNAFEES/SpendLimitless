# ClearSpend — Google Play Store Publishing Guide (A to Z)

Everything inside ClearSpend is built to pass Google Play Console review cleanly as a **Trusted Web Activity (TWA)** app.

---

## 1. Deploy Live HTTPS Site
1. Push this repository to GitHub and deploy to **Vercel** (`npm run build`, output `dist`).
2. Verify these live URLs open directly in your browser:
   - `https://<your-domain>/`
   - `https://<your-domain>/manifest.webmanifest`
   - `https://<your-domain>/privacy.html`
   - `https://<your-domain>/terms.html`
   - `https://<your-domain>/delete-data.html`
   - `https://<your-domain>/.well-known/assetlinks.json`

---

## 2. Generate Signed Android `.aab` Package
### Option A — PWABuilder (Easiest, No Android Studio Needed)
1. Visit [pwabuilder.com](https://www.pwabuilder.com/) and enter `https://<your-domain>/`.
2. Click **Package for Stores → Android → Generate Package**.
3. Set:
   - **Package ID**: `app.clearspend.twa`
   - **App Name**: `ClearSpend`
   - **Version**: `1.0.0` (Version Code `1`)
   - **Notification Delegation**: Disabled (no unnecessary permissions)
4. Download the `.zip` containing your signed `.aab` bundle and `assetlinks.json`.

### Option B — Bubblewrap CLI
1. Replace `YOUR_VERCEL_DOMAIN.vercel.app` inside `twa-manifest.json` with your deployed domain.
2. Run `npx @bubblewrap/cli update && npx @bubblewrap/cli build` to generate the `.aab`.

---

## 3. Connect Domain Ownership (`assetlinks.json`)
1. Copy the **SHA-256 fingerprint** from PWABuilder (or from Google Play Console → *Setup → App signing → App signing key certificate*).
2. Paste it into `public/.well-known/assetlinks.json` replacing `REPLACE_WITH_YOUR_PLAY_CONSOLE_APP_SIGNING_SHA256_FINGERPRINT`.
3. Redeploy so Android opens ClearSpend fullscreen without a browser URL bar.

---

## 4. Exact Google Play Console Answers

### Store Listing
- **App Name**: `ClearSpend`
- **Short Description (69 chars)**:
  `Track expenses, paste bank/UPI SMS, set budgets & manage subscriptions.`
- **Full Description**:
  `ClearSpend is a minimal, fast, offline-first personal expense tracker and subscription manager.`
  `- Quick Expense Entry & SMS Parser: Log expenses manually or paste a bank/UPI debit SMS to extract merchant, amount, and category locally on your device.`
  `- Monthly Budget & Progress: Track how much you spent this month and how much budget remains at a glance.`
  `- Category Breakdown & CSV Export: Search, filter by category, and export clean CSV reports or JSON backups.`
  `- Subscription Tracker: Monitor monthly and yearly recurring plans, flag unused plans to cancel, or pause subscriptions.`
  `- Private & Offline-First: No account required, no ads, no tracking, and no SMS read permissions. Your financial data stays strictly on your device.`
- **App Icon (512×512 PNG)**: Use `public/pwa-512x512.png`.
- **Category**: Finance.
- **Contact Email**: `zaidnafees8326@gmail.com`

### App Content & Policy Declarations
- **Privacy Policy URL**: `https://<your-domain>/privacy.html`
- **Data Deletion URL**: `https://<your-domain>/delete-data.html`
- **Data Safety**:
  - Does your app collect or share any required user data types? → **No** (100% local on-device storage).
- **Ads**: **No, my app does not contain ads.**
- **Financial Features**:
  - Select **None of the above / Personal expense & budget tracking only** (ClearSpend does not offer loans, banking, payments, crypto, or investment advice).
- **Target Audience**: 18+ (or 13+ General Utility; not designed for children).
- **Government Apps**: No.
- **Content Rating (IARC)**: Everyone / PEGI 3.
