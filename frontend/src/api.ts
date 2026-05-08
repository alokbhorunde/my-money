const BASE = process.env.EXPO_PUBLIC_BACKEND_URL;

async function post<T>(path: string, body: any): Promise<T> {
  const res = await fetch(`${BASE}/api${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function suggestCategory(note: string, categories: string[], type: 'expense' | 'income' = 'expense') {
  return post<{ category: string; confidence: number }>(`/ai/suggest-category`, {
    note,
    categories,
    transaction_type: type,
  });
}

export async function getInsights(payload: {
  month_label: string;
  currency: string;
  expense_total: number;
  income_total: number;
  top_expense_categories: { name: string; amount: number }[];
  transaction_count: number;
}) {
  return post<{ summary: string; tips: string[] }>(`/ai/insights`, payload);
}

export async function transcribeVoice(uri: string, mime: string = 'audio/m4a'): Promise<{ text: string }> {
  const form = new FormData();
  // RN FormData accepts { uri, name, type } objects
  // @ts-ignore
  form.append('file', { uri, name: 'voice.m4a', type: mime });
  const res = await fetch(`${BASE}/api/voice/transcribe`, {
    method: 'POST',
    body: form as any,
  });
  if (!res.ok) throw new Error(`Transcribe error ${res.status}`);
  return res.json();
}

export async function parseVoice(text: string, categories: string[]) {
  return post<{
    amount: number | null;
    note: string | null;
    category: string | null;
    transaction_type: 'expense' | 'income' | 'transfer';
  }>(`/voice/parse`, { text, categories });
}
