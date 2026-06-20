import AsyncStorage from '@react-native-async-storage/async-storage';

export type TxType = 'expense' | 'income' | 'transfer';

export interface Account {
  id: string;
  name: string;
  balance: number; // initial/current balance
  iconKey: string;
}
export interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
  iconKey: string;
}
export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  accountId: string;
  toAccountId?: string;
  categoryId?: string;
  note?: string;
  date: string; // ISO
  createdAt: string;
}
export interface Budget {
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM
}
export type HomePeriod = 'day' | 'week' | 'month';
export interface Settings {
  currency: string; // e.g. USD
  currencySymbol: string; // e.g. $
  reminderEnabled: boolean;
  analyticsEnabled: boolean;
  onboarded: boolean;
  themePreference: 'system' | 'light' | 'dark';
  homePeriod: HomePeriod; // overview summary window
}

const KEYS = {
  accounts: 'mm.accounts',
  categories: 'mm.categories',
  transactions: 'mm.transactions',
  budgets: 'mm.budgets',
  settings: 'mm.settings',
};

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

const DEFAULT_SETTINGS: Settings = {
  currency: 'INR',
  currencySymbol: '₹',
  reminderEnabled: false,
  analyticsEnabled: false,
  onboarded: false,
  themePreference: 'system',
  homePeriod: 'month',
};

const DEFAULT_ACCOUNTS: Account[] = [
  { id: uid(), name: 'Cash', balance: 0, iconKey: 'wallet' },
  { id: uid(), name: 'Bank', balance: 0, iconKey: 'landmark' },
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: uid(), name: 'Food', type: 'expense', iconKey: 'utensils' },
  { id: uid(), name: 'Transport', type: 'expense', iconKey: 'car' },
  { id: uid(), name: 'Shopping', type: 'expense', iconKey: 'shopping-bag' },
  { id: uid(), name: 'Bills', type: 'expense', iconKey: 'zap' },
  { id: uid(), name: 'Entertainment', type: 'expense', iconKey: 'ticket' },
  { id: uid(), name: 'Health', type: 'expense', iconKey: 'heart-pulse' },
  { id: uid(), name: 'Other', type: 'expense', iconKey: 'circle' },
  { id: uid(), name: 'Salary', type: 'income', iconKey: 'briefcase' },
  { id: uid(), name: 'Freelance', type: 'income', iconKey: 'laptop' },
  { id: uid(), name: 'Gift', type: 'income', iconKey: 'gift' },
];

async function getJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(key);
    if (v == null) return fallback;
    return JSON.parse(v) as T;
  } catch {
    return fallback;
  }
}
async function setJSON<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function getSettings(): Promise<Settings> {
  const stored = await getJSON<Partial<Settings>>(KEYS.settings, DEFAULT_SETTINGS);
  // Merge with defaults so settings added in later versions are always present.
  return { ...DEFAULT_SETTINGS, ...stored };
}
export async function saveSettings(s: Settings) {
  await setJSON(KEYS.settings, s);
}
export async function patchSettings(p: Partial<Settings>): Promise<Settings> {
  const cur = await getSettings();
  const next = { ...cur, ...p };
  await saveSettings(next);
  return next;
}

export async function getAccounts(): Promise<Account[]> {
  const a = await getJSON<Account[] | null>(KEYS.accounts, null as any);
  if (!a) {
    await setJSON(KEYS.accounts, DEFAULT_ACCOUNTS);
    return DEFAULT_ACCOUNTS;
  }
  return a;
}
export async function saveAccounts(a: Account[]) {
  await setJSON(KEYS.accounts, a);
}

export async function getCategories(): Promise<Category[]> {
  const c = await getJSON<Category[] | null>(KEYS.categories, null as any);
  if (!c) {
    await setJSON(KEYS.categories, DEFAULT_CATEGORIES);
    return DEFAULT_CATEGORIES;
  }
  return c;
}
export async function saveCategories(c: Category[]) {
  await setJSON(KEYS.categories, c);
}

export async function getTransactions(): Promise<Transaction[]> {
  return getJSON<Transaction[]>(KEYS.transactions, []);
}
export async function saveTransactions(t: Transaction[]) {
  await setJSON(KEYS.transactions, t);
}
export async function addTransaction(tx: Omit<Transaction, 'id' | 'createdAt'>) {
  const all = await getTransactions();
  const t: Transaction = { ...tx, id: uid(), createdAt: new Date().toISOString() };
  await saveTransactions([t, ...all]);
  return t;
}
export async function getTransaction(id: string): Promise<Transaction | undefined> {
  const all = await getTransactions();
  return all.find((t) => t.id === id);
}
export async function updateTransaction(id: string, updates: Omit<Transaction, 'id' | 'createdAt'>) {
  const all = await getTransactions();
  const idx = all.findIndex((t) => t.id === id);
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...updates };
    await saveTransactions(all);
    return all[idx];
  }
  throw new Error('Transaction not found');
}
export async function deleteTransaction(id: string) {
  const all = await getTransactions();
  await saveTransactions(all.filter((t) => t.id !== id));
}

export async function getBudgets(): Promise<Budget[]> {
  return getJSON<Budget[]>(KEYS.budgets, []);
}
export async function saveBudgets(b: Budget[]) {
  await setJSON(KEYS.budgets, b);
}
export async function setBudget(categoryId: string, month: string, amount: number) {
  const all = await getBudgets();
  const idx = all.findIndex((b) => b.categoryId === categoryId && b.month === month);
  if (idx >= 0) {
    if (amount <= 0) all.splice(idx, 1);
    else all[idx] = { categoryId, month, amount };
  } else if (amount > 0) {
    all.push({ categoryId, month, amount });
  }
  await saveBudgets(all);
}

export async function resetAll() {
  await AsyncStorage.multiRemove([...Object.values(KEYS), 'mm.tutorialCompleted']);
}

export const newId = uid;
