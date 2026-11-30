/**
 * Extracts YYYY-MM-DD from an ISO date string or YYYY-MM-DD string
 * without shifting across local timezones.
 */
export function toIsoDatePart(value: string): string {
  if (!value) return "";
  return value.slice(0, 10);
}

/**
 * Parses a YYYY-MM-DD (or ISO) string into a local Date at midnight
 * so display formatting matches the calendar date regardless of timezone.
 */
export function parseDateOnly(value: string): Date {
  const [y, m, d] = toIsoDatePart(value).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDisplayDate(value: string | null | undefined): string {
  if (!value) return "—";
  const date = parseDateOnly(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function formatLongDate(value: string): string {
  const date = parseDateOnly(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function capitalize(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

