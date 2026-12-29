export const HALF_HOUR_OPTIONS: string[] = Array.from(
  { length: 48 },
  (_, index) => {
    const hours = Math.floor(index / 2);
    const minutes = index % 2 === 0 ? 0 : 30;
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`;
  },
);

export const HALF_HOUR_SET: ReadonlySet<string> = new Set(HALF_HOUR_OPTIONS);

export function isHalfHour(value: string): boolean {
  return HALF_HOUR_SET.has(value);
}

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear().toString().padStart(4, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function composeLocalDateTime(date: string, hour: string): string {
  return `${date}T${hour}`;
}

const LOCAL_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidLocalDate(value: string): boolean {
  if (!LOCAL_DATE_REGEX.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = timeProvider.newDate(`${value}T00:00:00`);
  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === year &&
    date.getMonth() + 1 === month &&
    date.getDate() === day
  );
}

export function formatLocalDateValue(value: string | Date): string {
  return formatLocalDate(timeProvider.newDate(value));
}

/**
 * Single time provider for the frontend.
 * It is the only place that creates Date instances.
 * `todayLocal`, `formatLocalDate` and `toUtcIso` operate on the user's
 * local time, while `formatUtcDate` formats values in UTC.
 */
export const timeProvider = {
  newDate(value?: string | number | Date): Date {
    if (value === undefined) {
      return new Date();
    }
    return value instanceof Date ? new Date(value.getTime()) : new Date(value);
  },

  nowUtcIso(): string {
    return timeProvider.newDate().toISOString();
  },

  /** Returns today's date in the user's local time zone (YYYY-MM-DD). */
  todayLocal(): string {
    return formatLocalDate(timeProvider.newDate());
  },

  /**
   * Parses a local date-time string (date without offset is treated as local
   * time by `Date`) and returns the UTC instant as an ISO string.
   */
  toUtcIso(localDateTime: string): string {
    return timeProvider.newDate(localDateTime).toISOString();
  },

  /**
   * Parses a date/date-time value into epoch milliseconds. The name is kept
   * for compatibility; no explicit UTC conversion is performed beyond what
   * the `Date` parser does for the given input.
   */
  parseUtc(value: string): number {
    return timeProvider.newDate(value).getTime();
  },

  /** Formats a date value as YYYY-MM-DD in UTC. */
  formatUtcDate(value: string): string {
    const date = timeProvider.newDate(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toISOString().slice(0, 10);
  },

  /** Formats a date value as YYYY-MM-DD in the user's local time zone. */
  formatLocalDateValue(value: string | Date): string {
    return formatLocalDateValue(value);
  },
};

export function formatDurationHoursMinutes(durationMs: number): string {
  if (!Number.isFinite(durationMs) || durationMs < 0) {
    return "0:00";
  }

  const totalMinutes = Math.round(durationMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${minutes.toString().padStart(2, "0")}`;
}
