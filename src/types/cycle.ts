export type FlowIntensity = "light" | "medium" | "heavy";

export type CyclePhase =
  | "Menstrual"
  | "Follicular"
  | "Ovulation"
  | "Luteal"
  | "Unknown";

export interface PeriodLog {
  _id: string;
  startDate: string;
  endDate: string;
  periodLength: number;
  cycleLength?: number | null;
  flowIntensity: FlowIntensity;
  symptoms: string[];
  mood: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

export interface CycleSummary {
  totalCyclesLogged: number;
  averageCycleLength: number;
  averagePeriodLength: number;
  lastPeriod: PeriodLog | null;
  nextPredictedPeriod: DateRange | null;
  ovulationDate: string | null;
  fertileWindow: DateRange | null;
  currentCycleDay: number | null;
  daysUntilNextPeriod: number | null;
  currentPhase: CyclePhase;
}

export interface CycleSettings {
  _id?: string;
  defaultCycleLength: number;
  defaultPeriodLength: number;
  lutealPhaseLength: number;
}

export interface SummaryResponse {
  summary: CycleSummary;
  recentPeriods: PeriodLog[];
  settings: CycleSettings;
}

export interface CalendarDay {
  date: string;
  day: number;
  isPeriod: boolean;
  isPredictedPeriod: boolean;
  isOvulation: boolean;
  isFertile: boolean;
  periodId: string | null;
  flowIntensity: FlowIntensity | null;
  symptoms: string[];
  mood: string;
}

export interface CalendarResponse {
  year: number;
  month: number;
  stats: CycleSummary;
  days: CalendarDay[];
}

export interface CreatePeriodPayload {
  startDate: string;
  endDate?: string;
  periodLength?: number;
  flowIntensity?: FlowIntensity;
  symptoms?: string[];
  mood?: string;
  notes?: string;
}

export type UpdatePeriodPayload = Partial<CreatePeriodPayload>;

export interface UpdateSettingsPayload {
  defaultCycleLength: number;
  defaultPeriodLength: number;
  lutealPhaseLength: number;
}

export type UserRole = "owner" | "partner";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  role?: UserRole;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface PartnerLoginPayload {
  partnerCode: string;
}

export interface PartnerCodeResponse {
  partnerCode: string | null;
  partnerCodeCreatedAt: string | null;
}


