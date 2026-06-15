<div align="center">

# 💰 MyMoney · Myfin

**A premium, privacy-first personal finance & expense tracker — built with Expo + React Native**

[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?style=flat-square&logo=react&logoColor=white)](https://reactnative.dev)
[![Expo SDK](https://img.shields.io/badge/Expo_SDK-54-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Offline First](https://img.shields.io/badge/Offline-First-7BE089?style=flat-square)](#-privacy--offline-first)

*Local-first · Interactive Analytics · Budgets · Backup & Restore · Glass UI*

</div>

---

## ✨ Overview

Myfin is a **100% offline, local-first** mobile finance app with a warm glass aesthetic. Track expenses and income, organize them with custom categories and accounts, set monthly budgets, and visualize your spending with interactive charts — all stored privately on your device. No account, no sign-in, no servers.

---

## 🔐 Privacy & Offline-First

- **Your data never leaves your device.** Everything is persisted locally with `AsyncStorage`.
- **No network calls.** The app makes zero API requests — it works fully offline, in airplane mode, anywhere.
- **No account required.** Open the app and start tracking immediately.
- **You own your data.** Export to CSV or create a portable `.mbak` backup file at any time.

---

## 🌟 Features

### 💳 Core Ledger
Expense · Income · Transfer flows with a tactile custom keypad supporting inline math (`+`, `−`, `×`, `÷`). Multi-account support — cash, bank, wallets — with running balances.

### 🏷️ Categories & Accounts
Fully customizable categories (icon + name + type) and accounts. Ships with sensible defaults you can edit, add to, or remove.

### 📊 Interactive Analytics
Donut, bar, and line charts via `react-native-gifted-charts`. Drill into category breakdowns, review income vs. expense flow, and browse by month.

### 📅 Budgets & Limits
Per-category, per-month budget thresholds with visual progress bars and overspend highlighting.

### 🔎 Search & Records
Month-by-month records view with grouped daily activity, plus a dedicated search screen across all transactions.

### 💾 Backup, Restore & Export
- **Backup / Restore** — save and reload your full dataset as a single `.mbak` file (via `expo-file-system` + `expo-sharing` + `expo-document-picker`).
- **CSV Export** — export transactions as a spreadsheet-friendly `.csv`.

### 🔔 Daily Reminders
Optional daily evening reminder to log expenses, powered by `expo-notifications` (scheduled entirely on-device).

### 🎨 Theming & Currency
System / Light / Dark theme preference and a wide currency picker (symbol + code), configurable in onboarding or settings.

### 👋 Onboarding
A short guided setup: choose currency, opt into reminders, review the privacy stance, and take a quick feature tour.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native 0.81.5, Expo SDK 54, React 19 |
| Language | TypeScript (strict) |
| Navigation | Expo Router v6 (file-based — tabs, drawer, onboarding) |
| UI / Glass | `expo-blur`, `expo-linear-gradient`, `react-native-svg`, `lucide-react-native` |
| Charts | `react-native-gifted-charts` |
| Animations | `react-native-reanimated` v4 |
| Storage | `@react-native-async-storage/async-storage` (local) |
| Files | `expo-file-system`, `expo-sharing`, `expo-document-picker` |
| Notifications | `expo-notifications` |
| Fonts | Inter + Playfair Display (`@expo-google-fonts`) |

> **Note:** A minimal FastAPI stub lives in `backend/` (a health-check endpoint only). The app **does not** currently use it — Myfin is fully self-contained on the device. See [Backend](#-backend-optional).

---

## 📁 Project Structure

```
my-money/
├── backend/                         # Optional FastAPI stub (health check only — unused by the app)
│   ├── tests/test_mymoney_api.py
│   ├── server.py
│   └── requirements.txt
│
└── frontend/
    ├── android/                     # Native Android project (Hermes, adaptive icon, splash)
    ├── app/                         # Expo Router routes
    │   ├── (tabs)/                  # Records · Analysis · Accounts · Categories · Budgets
    │   ├── onboarding/              # currency · reminder · analytics · tutorial
    │   ├── drawer.tsx               # Side drawer (theme, currency, settings)
    │   ├── settings.tsx             # Full-screen settings
    │   ├── add-transaction.tsx      # Keypad + category/account picker
    │   ├── search.tsx               # Transaction search
    │   ├── export-records.tsx       # CSV export
    │   └── backup-restore.tsx       # .mbak backup & restore
    ├── src/
    │   ├── components/              # Brand, glass cards, icons, action sheets, charts
    │   ├── storage.ts               # AsyncStorage CRUD (accounts, categories, tx, budgets, settings)
    │   ├── theme.ts                 # Color + design tokens
    │   ├── ThemeContext.tsx         # Theme provider (system/light/dark)
    │   ├── notifications.ts         # On-device reminder scheduling
    │   └── utils.ts                 # Currency list, date/money helpers
    ├── app.json
    ├── eas.json
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js LTS + npm or Yarn
- The **Expo Go** app on your device (or an Android/iOS emulator)

### Run the app

```bash
cd frontend
yarn install          # or: npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` / `i` to launch an emulator. No `.env` or backend setup is required — the app runs fully offline.

---

## 📦 Android Builds (EAS)

```bash
npm install -g eas-cli
```

| Profile | Command | Output |
|---|---|---|
| Preview (testing APK) | `eas build --profile preview --platform android` | `.apk` |
| Development (debug client) | `eas build --profile development --platform android` | `.apk` |
| Production (Play Store) | `eas build --profile production --platform android` | `.aab` |

The native Android project under `frontend/android/` uses the Hermes engine and a branded adaptive icon + splash screen.

---

## 🧪 Quality

```bash
cd frontend
npx tsc --noEmit      # type check
npx expo lint         # lint
npx expo export --platform android   # verify the production bundle builds
```

---

## 🖥️ Backend (Optional)

The `backend/` folder contains a minimal FastAPI app exposing only `GET /api/` and `GET /api/health`. **It is a placeholder — the mobile app does not call it**, and Myfin works completely without it. It's kept as a starting point should server-side sync or accounts be added in the future.

```bash
cd backend
python -m venv venv && source venv/bin/activate    # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn server:app --reload --host 127.0.0.1 --port 8000
# Health → http://127.0.0.1:8000/api/health
```

---

## 🎨 Design Tokens

| Token | Usage |
|---|---|
| Accent / Primary | Selected states, brand, primary text |
| Income Green | Positive balances, income rows |
| Expense Red | Outflow items, budget warnings |
| Glass surfaces | Blurred cards, bottom bar, overlays |

All tokens are defined in `frontend/src/theme.ts` and adapt to light/dark themes.

---

## 📄 License

MIT © Myfin Contributors
