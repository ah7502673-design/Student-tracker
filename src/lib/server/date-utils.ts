/**
 * Helpers for working with Prisma `@db.Date` columns (date-only, no time
 * component). We always construct/format these using UTC to avoid the
 * classic "off by one day" bug caused by local-timezone conversions.
 */

/** Parses a "yyyy-MM-dd" string into a UTC midnight Date for storage. */
export function parseDateOnly(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) throw new Error(`Invalid date string: ${dateStr}`);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Formats a Date (or DB date value) back to "yyyy-MM-dd" using its UTC parts. */
export function formatDateOnly(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function startOfMonthUTC(year: number, month1to12: number): Date {
  return new Date(Date.UTC(year, month1to12 - 1, 1));
}

/** Exclusive end (first day of the following month). Use with `lt` in queries. */
export function startOfNextMonthUTC(year: number, month1to12: number): Date {
  return new Date(Date.UTC(year, month1to12, 1));
}

export function todayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

export function addDaysUTC(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export function addMonthsUTC(date: Date, months: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, date.getUTCDate()));
}

export function monthKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}
