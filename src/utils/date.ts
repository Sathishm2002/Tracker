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

export function formatDateRange(
  startValue: string | null | undefined,
  endValue: string | null | undefined
): string {
  if (!startValue) return "—";
  if (!endValue) return formatDisplayDate(startValue);

  const start = parseDateOnly(startValue);
  const end = parseDateOnly(endValue);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return `${startValue} to ${endValue}`;
  }

  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const sameDay = sameMonth && start.getDate() === end.getDate();

  if (sameDay) {
    return formatDisplayDate(startValue);
  }

  const startMonth = start.toLocaleDateString("en-US", { month: "short" });
  const startDay = String(start.getDate()).padStart(2, "0");
  const endMonth = end.toLocaleDateString("en-US", { month: "short" });
  const endDay = String(end.getDate()).padStart(2, "0");

  if (sameMonth) {
    return `${startMonth} ${startDay} to ${endDay} ${end.getFullYear()}`;
  }

  if (sameYear) {
    return `${startMonth} ${startDay} to ${endMonth} ${endDay} ${end.getFullYear()}`;
  }

  return `${formatDisplayDate(startValue)} to ${formatDisplayDate(endValue)}`;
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

