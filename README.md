<div align="center">

# 💰 MyMoney · Myfin

**Premium personal finance & expense tracking — built with Expo + FastAPI**

[![React Native](https://img.shields.io/badge/React_Native-0.81.5-61DAFB?style=flat-square&logo=react&logoColor=white)](https://reactnative.dev)
[![Expo SDK](https://img.shields.io/badge/Expo_SDK-54-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.1-009688?style=flat-square&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![MongoDB](https://img.shields.io/badge/MongoDB-Motor_3.3-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://www.mongodb.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org)

*Voice Transactions · AI Insights · Interactive Analytics · Dark UI*

</div>

---

## ✨ Overview

MyMoney is a full-stack mobile finance app with a warm-dark aesthetic. Track expenses via voice, get AI-powered category suggestions, visualize your spending with interactive charts, and manage budgets — all from a beautifully crafted React Native interface backed by a FastAPI microservice.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                  Mobile Client (Expo)                │
│   ┌──────────────┐        ┌──────────────────────┐  │
│   │  Expo Router │        │  AsyncStorage (local) │  │
│   │  (tabs, drawer│       │  expo-audio (mic)     │  │
│   │   onboarding)│        │  expo-notifications   │  │
│   └──────┬───────┘        └──────────────────────┘  │
└──────────┼──────────────────────────────────────────┘
           │ REST /api
┌──────────▼──────────────────────────────────────────┐
│                  Backend (FastAPI)                   │
│   ┌──────────┐   ┌─────────────┐   ┌─────────────┐  │
│   │ MongoDB  │   │  AWS Boto3  │   │  OpenAI     │  │
│   │ (Motor)  │   │  (Storage)  │   │  Whisper    │  │
│   └──────────┘   └─────────────┘   └─────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## 🌟 Features

### 🎙️ Voice Transaction Entry
Tap the pulsing mic FAB → speak your expense → done. Audio recorded with `expo-audio`, transcribed via **OpenAI Whisper**, then auto-parsed into amount, type, category, and note.

### 🧠 AI-Powered Insights
Monthly spending summaries and smart category suggestions powered by an LLM backend. Detects patterns and flags overspend automatically.

### 📊 Interactive Analytics
Donut and bar charts via `react-native-gifted-charts`. Drill into category breakdowns, compare months, and review trends at a glance.

### 💳 Core Ledger
Expense · Income · Transfer flows with a tactile custom keypad (inline math: `+`, `-`, `×`, `÷`). Multi-account support — cash, bank, digital wallets.

### 📅 Budgets & Limits
Per-category monthly thresholds with visual progress bars. Overspend warnings surface before you go over — not after.

### 🔔 Onboarding & Reminders
4-slide interactive intro. Auto-configures INR, requests notification permissions, and sets a daily evening reminder on first launch.

---

## 🛠️ Tech Stack

### Frontend
| Layer | Technology |
|---|---|
| Framework | React Native 0.81.5, Expo SDK 54, React 19 |
| Language | TypeScript |
| Navigation | Expo Router v6 (file-based, tabs + drawer) |
| UI / Glass | `expo-blur`, `expo-linear-gradient`, `lucide-react-native` |
| Charts | `react-native-gifted-charts` |
| Animations | `react-native-reanimated` v4 (spring physics) |
| Storage | `@react-native-async-storage/async-storage` |
| Hardware | `expo-audio`, `expo-notifications`, `expo-haptics` |

### Backend
| Layer | Technology |
|---|---|
| Framework | FastAPI 0.110.1, Python 3.10+, Uvicorn |
| Database | MongoDB + Motor async driver 3.3.1 |
| AI / Voice | OpenAI Whisper, Emergent LLM API |
| Cloud | AWS Boto3 |
| Auth | Python-Jose / PyJWT, Pydantic v2 |
| Quality | Pytest, Black, Flake8, Mypy |

---

## 📁 Project Structure

```
mymoney/
├── backend/
│   ├── tests/
│   │   └── test_mymoney_api.py      # Health + routing tests
│   ├── server.py                    # CORS, routers, app config
│   └── requirements.txt
│
└── frontend/
    ├── android/
    │   └── gradle.properties        # Hermes, Proguard, arm64 config
    ├── app/
    │   ├── (tabs)/                  # Records · Analysis · Budgets · ...
    │   ├── onboarding/              # 4-slide setup flow
    │   ├── drawer.tsx               # Side drawer + settings link
    │   ├── settings.tsx             # Full-screen settings
    │   └── add-transaction.tsx      # Keypad + category picker
    ├── src/
    │   ├── components/              # Glass cards, action sheets, wrappers
    │   ├── storage.ts               # AsyncStorage CRUD
    │   ├── theme.ts                 # Color + design tokens
    │   └── notifications.ts        # Reminder scheduling
    ├── app.json
    ├── eas.json
    └── package.json
```

---

## 🚀 Getting Started

### Prerequisites
- **Frontend** — Node.js LTS, npm/Yarn, Expo Go on your device
- **Backend** — Python 3.10+, MongoDB instance

---

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: .\venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env`:

```env
EXPO_PUBLIC_BACKEND_URL=http://127.0.0.1:8000
MONGO_URI=mongodb://localhost:27017/mymoney
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
OPENAI_API_KEY=your_openai_key
```

```bash
uvicorn server:app --reload --host 127.0.0.1 --port 8000
# Swagger docs → http://127.0.0.1:8000/docs
```

---

### Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
EXPO_PUBLIC_BACKEND_URL=http://your-local-ip:8000
```

```bash
npx expo start --go --tunnel
# Scan the QR code in Expo Go
```

> `--tunnel` lets your physical device reach your local server across networks.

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

**Optimizations baked in** (`gradle.properties`):
- R8 + Proguard minification in release builds
- Hermes JS engine for fast startup
- `arm64-v8a` only on preview (no fat APK)

---

## 🎨 Design Tokens

| Token | Value | Usage |
|---|---|---|
| Primary Background | `#4A4946` | Deep base screens |
| Secondary Surface | `#3F3E3B` | Card backgrounds |
| Accent Cream | `#EFE8A5` | Selected states, primary text |
| Income Green | `#7BE089` | Positive balances, income rows |
| Expense Red | `#FF8B6E` | Outflow items, budget warnings |
| Glass Blur Intensity | `70` | Modal + layout overlays |

All tokens defined in `frontend/src/theme.ts`.

---

## 🧪 Testing

```bash
# Backend
cd backend && pytest

# Frontend (lint + type check)
cd frontend && npx tsc --noEmit
```

---

## 📄 License

MIT © Myfin Contributors