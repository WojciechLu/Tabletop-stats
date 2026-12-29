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

/**
 * Single time provider for the frontend.
 * It is the only place that creates Date instances, and all values
 * that leave the provider for storage/display are UTC.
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

  todayLocal(): string {
    return formatLocalDate(timeProvider.newDate());
  },

  toUtcIso(localDateTime: string): string {
    return timeProvider.newDate(localDateTime).toISOString();
  },

  parseUtc(value: string): number {
    return timeProvider.newDate(value).getTime();
  },

  formatUtcDate(value: string): string {
    const date = timeProvider.newDate(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toISOString().slice(0, 10);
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
