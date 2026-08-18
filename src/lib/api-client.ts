/**
 * Thin fetch wrappers around our own REST API (src/app/api/**).
 *
 * Kept deliberately framework-agnostic: every function here just does a
 * fetch + JSON parse against a relative `/api/...` URL. A future React
 * Native / Flutter client can reuse the exact same endpoints by pointing
 * `API_BASE` at the deployed origin and forwarding the Supabase session
 * cookie/JWT — no server logic has to move.
 */

const API_BASE = "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body.error ?? message;
    } catch {
      // ignore parse failure, use default message
    }
    throw new Error(message);
  }

  return res.json();
}

// ── Categories ──────────────────────────────────────────────────────────
// These mirror what actually crosses the wire as JSON (dates as ISO strings,
// Prisma Decimal as number/string) rather than reusing Prisma's generated
// model types, whose `Date`/`Decimal` field types only hold before serialization.
export interface CategoryDTO {
  id: string;
  userId: string;
  name: string;
  type: "income" | "expense";
  color: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export const categoriesApi = {
  list: (type?: "income" | "expense") =>
    request<{ categories: CategoryDTO[] }>(`/api/categories${type ? `?type=${type}` : ""}`),
  create: (input: { name: string; type: "income" | "expense"; color: string; icon: string }) =>
    request<{ category: CategoryDTO }>("/api/categories", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (id: string, input: Partial<{ name: string; color: string; icon: string; type: "income" | "expense" }>) =>
    request<{ category: CategoryDTO }>(`/api/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  remove: (id: string) =>
    request<{ success: true }>(`/api/categories/${id}`, { method: "DELETE" }),
};

// ── Transactions ─────────────────────────────────────────────────────────
export interface TransactionDTO {
  id: string;
  userId: string;
  categoryId: string | null;
  amount: number;
  type: "income" | "expense";
  note: string | null;
  date: string;
  isRecurring: boolean;
  recurrenceFreq: "weekly" | "monthly" | null;
  recurrenceEndDate: string | null;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
  category: CategoryDTO | null;
}

export interface TransactionListParams {
  page?: number;
  pageSize?: number;
  type?: "income" | "expense";
  categoryId?: string;
  from?: string;
  to?: string;
  search?: string;
  sort?: "date_desc" | "date_asc" | "amount_desc" | "amount_asc";
}

export interface TransactionInputDTO {
  categoryId?: string | null;
  amount: number;
  type: "income" | "expense";
  note?: string | null;
  date: string;
  isRecurring?: boolean;
  recurrenceFreq?: "weekly" | "monthly" | null;
  recurrenceEndDate?: string | null;
}

export const transactionsApi = {
  list: (params: TransactionListParams = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).reduce<Record<string, string>>((acc, [k, v]) => {
        if (v !== undefined && v !== "") acc[k] = String(v);
        return acc;
      }, {})
    ).toString();
    return request<{
      items: TransactionDTO[];
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    }>(`/api/transactions${qs ? `?${qs}` : ""}`);
  },
  create: (input: TransactionInputDTO) =>
    request<{ transaction: TransactionDTO }>("/api/transactions", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  update: (id: string, input: Partial<TransactionInputDTO>) =>
    request<{ transaction: TransactionDTO }>(`/api/transactions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  remove: (id: string) =>
    request<{ success: true }>(`/api/transactions/${id}`, { method: "DELETE" }),
};

// ── Budgets ─────────────────────────────────────────────────────────────
export interface BudgetDTO {
  id: string;
  userId: string;
  categoryId: string;
  monthlyLimit: number;
  createdAt: string;
  updatedAt: string;
  category: CategoryDTO;
  spent: number;
  remaining: number;
  percent: number;
  isOverBudget: boolean;
}

export const budgetsApi = {
  list: () => request<{ budgets: BudgetDTO[] }>("/api/budgets"),
  upsert: (input: { categoryId: string; monthlyLimit: number }) =>
    request<{ budget: BudgetDTO }>("/api/budgets", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  remove: (id: string) => request<{ success: true }>(`/api/budgets/${id}`, { method: "DELETE" }),
};

// ── Summary / Dashboard ────────────────────────────────────────────────
export interface SummaryResponse {
  currency: string;
  month: { year: number; month: number; income: number; expense: number; balance: number };
  trend: { date: string; income: number; expense: number }[];
  recentTransactions: TransactionDTO[];
}

export const summaryApi = {
  get: (year?: number, month?: number) =>
    request<SummaryResponse>(
      `/api/summary${year && month ? `?year=${year}&month=${month}` : ""}`
    ),
};

// ── Calendar ────────────────────────────────────────────────────────────
export interface CalendarDay {
  date: string;
  income: number;
  expense: number;
  net: number;
  count: number;
}

export const calendarApi = {
  month: (year: number, month: number) =>
    request<{ year: number; month: number; days: Record<string, CalendarDay>; currency: string }>(
      `/api/calendar?year=${year}&month=${month}`
    ),
  day: (date: string) =>
    request<{
      date: string;
      transactions: TransactionDTO[];
      income: number;
      expense: number;
      net: number;
      currency: string;
    }>(`/api/calendar/day?date=${date}`),
};

// ── Analytics ───────────────────────────────────────────────────────────
export interface CategoryBreakdownItem {
  categoryId: string | null;
  name: string;
  color: string;
  icon: string;
  total: number;
}

export interface AnalyticsResponse {
  currency: string;
  expenseBreakdown: CategoryBreakdownItem[];
  incomeBreakdown: CategoryBreakdownItem[];
  monthlyTrend: { month: string; income: number; expense: number }[];
  momChange: { incomePct: number; expensePct: number; netPct: number };
}

export const analyticsApi = {
  get: (year?: number, month?: number) =>
    request<AnalyticsResponse>(
      `/api/analytics${year && month ? `?year=${year}&month=${month}` : ""}`
    ),
};

// ── User / profile ──────────────────────────────────────────────────────
export const userApi = {
  get: () => request<{ user: { id: string; email: string; name: string | null; currency: string } }>(
    "/api/user"
  ),
  update: (input: { name?: string | null; currency: string }) =>
    request<{ user: { id: string; email: string; name: string | null; currency: string } }>(
      "/api/user",
      { method: "PATCH", body: JSON.stringify(input) }
    ),
};

export const recurringApi = {
  generate: () => request<{ mode: string; transactionsCreated: number }>("/api/recurring/generate", { method: "POST" }),
};
