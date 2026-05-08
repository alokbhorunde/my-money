# MyMoney — Product Requirements

## Overview
MyMoney is a calm, cozy, Apple-Liquid-Glass-styled personal finance & expense tracking React Native (Expo) app. Local-only data via AsyncStorage; FastAPI backend powers AI features (smart category suggestions, monthly insights, voice transcription).

## Tech
- Frontend: Expo SDK 54, expo-router, react-native-gifted-charts, lucide-react-native, expo-blur, expo-linear-gradient, expo-audio, @react-native-async-storage/async-storage
- Backend: FastAPI + emergentintegrations (Claude Haiku 4.5 + OpenAI Whisper-1) using Emergent LLM key
- No authentication (local-only). No MongoDB persistence required for MVP.

## Features
- Onboarding: Currency selection, daily reminder consent, analytics consent, 4-slide tutorial
- Tab navigation (5 tabs):
  - Records: month nav, summary (Expense/Income/Total), date-grouped transactions, FAB + voice FAB
  - Analysis: month nav, expense/income tabs, donut chart, AI smart insights, breakdown bars
  - Budgets: month nav, monthly total budget vs spent, per-category set/edit budget
  - Accounts: total balance, list cards with computed balances, add/edit/delete
  - Categories: expense + income lists, add/edit/delete (FAB)
- Add Transaction: Income/Expense/Transfer, calculator keypad (+ - × ÷ = C ⌫), account/category bottom-sheet pickers, AI category suggest from note, save shortcut
- Voice Entry: glass overlay with pulsing record button, expo-audio recording → POST /api/voice/transcribe (Whisper) → /api/voice/parse (LLM) → save
- Side Drawer: export, reset, settings
- Visual: warm dark gradient + frosted glass cards, cream/red/green accents, smooth animations

## Backend endpoints
- GET /api/health
- POST /api/ai/suggest-category
- POST /api/ai/insights
- POST /api/voice/transcribe (multipart)
- POST /api/voice/parse

## Smart business enhancement
"Voice + AI category suggestion" makes the entry experience 3-second fast, dramatically improving habit adherence — the #1 retention metric for finance apps.
