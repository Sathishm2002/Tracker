import type {
  AuthResponse,
  AuthUser,
  CalendarResponse,
  CreatePeriodPayload,
  CycleSettings,
  LoginPayload,
  PartnerCodeResponse,
  PartnerLoginPayload,
  PeriodLog,
  RegisterPayload,
  SummaryResponse,
  UpdatePeriodPayload,
  UpdateSettingsPayload,
} from "../types/cycle";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") ??
  (import.meta.env.DEV ? "" : "http://localhost:5000");

const TOKEN_STORAGE_KEY = "hercycle_token";

let unauthorizedHandler: (() => void) | null = null;

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = getStoredToken();

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    if (
      response.status === 401 &&
      !path.startsWith("/api/auth/login") &&
      !path.startsWith("/api/auth/register") &&
      !path.startsWith("/api/auth/partner-login")
    ) {
      setStoredToken(null);
      unauthorizedHandler?.();
    }

    let message = `Request failed (${response.status})`;
    try {
      const errorBody = (await response.json()) as {
        message?: string;
        error?: string;
      };
      if (errorBody.message) message = errorBody.message;
      else if (errorBody.error) message = errorBody.error;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(message);
  }

  return (await response.json()) as T;
}

export const herCycleApi = {
  getHealth: () =>
    request<{ status: string; service: string }>("/api/health"),

  register: (payload: RegisterPayload) =>
    request<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  login: (payload: LoginPayload) =>
    request<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getMe: () => request<{ user: AuthUser }>("/api/auth/me"),

  partnerLogin: (payload: PartnerLoginPayload) =>
    request<AuthResponse>("/api/auth/partner-login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  getPartnerCode: () =>
    request<PartnerCodeResponse>("/api/auth/partner-code"),

  generatePartnerCode: () =>
    request<PartnerCodeResponse>("/api/auth/partner-code", {
      method: "POST",
    }),

  revokePartnerCode: () =>
    request<{ message: string }>("/api/auth/partner-code", {
      method: "DELETE",
    }),

  getSummary: () => request<SummaryResponse>("/api/periods/summary"),

  getCalendar: (year?: number, month?: number) => {
    const params = new URLSearchParams();
    if (year !== undefined) params.set("year", String(year));
    if (month !== undefined) params.set("month", String(month));
    const qs = params.toString();
    return request<CalendarResponse>(
      `/api/periods/calendar${qs ? `?${qs}` : ""}`
    );
  },

  getPeriods: () => request<PeriodLog[]>("/api/periods"),

  getPeriod: (id: string) => request<PeriodLog>(`/api/periods/${id}`),

  createPeriod: (payload: CreatePeriodPayload) =>
    request<PeriodLog>("/api/periods", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updatePeriod: (id: string, payload: UpdatePeriodPayload) =>
    request<PeriodLog>(`/api/periods/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deletePeriod: (id: string) =>
    request<{ message: string; id: string }>(`/api/periods/${id}`, {
      method: "DELETE",
    }),

  getSettings: () => request<CycleSettings>("/api/settings"),

  updateSettings: (payload: UpdateSettingsPayload) =>
    request<CycleSettings>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
};
