import type {
  CalendarResponse,
  CreatePeriodPayload,
  CycleSettings,
  PeriodLog,
  SummaryResponse,
  UpdatePeriodPayload,
  UpdateSettingsPayload,
} from "../types/cycle";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:5000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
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

