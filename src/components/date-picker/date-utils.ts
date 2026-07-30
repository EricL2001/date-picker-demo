import type { CalendarCell } from "./types";

export const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

export const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const MONTH_SHORT_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isDateDisabled(date: Date, minDate?: Date, maxDate?: Date): boolean {
  const day = startOfDay(date);
  if (minDate && day < startOfDay(minDate)) return true;
  if (maxDate && day > startOfDay(maxDate)) return true;
  return false;
}

/** True if every day in the month is outside [min, max]. */
export function isMonthDisabled(
  year: number,
  month: number,
  minDate?: Date,
  maxDate?: Date,
): boolean {
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  if (minDate && monthEnd < startOfDay(minDate)) return true;
  if (maxDate && monthStart > startOfDay(maxDate)) return true;
  return false;
}

/** True if every day in the year is outside [min, max]. */
export function isYearDisabled(
  year: number,
  minDate?: Date,
  maxDate?: Date,
): boolean {
  const yearStart = new Date(year, 0, 1);
  const yearEnd = new Date(year, 11, 31);
  if (minDate && yearEnd < startOfDay(minDate)) return true;
  if (maxDate && yearStart > startOfDay(maxDate)) return true;
  return false;
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function addYears(date: Date, amount: number): Date {
  return new Date(date.getFullYear() + amount, date.getMonth(), 1);
}

export function getDecadeStart(year: number): number {
  return Math.floor(year / 10) * 10;
}

export function formatHeaderLabel(
  viewLevel: "day" | "month" | "year" | "time",
  focusDate: Date,
): string {
  if (viewLevel === "time") {
    return focusDate.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  if (viewLevel === "day") {
    return `${MONTH_LABELS[focusDate.getMonth()]} ${focusDate.getFullYear()}`;
  }
  if (viewLevel === "month") {
    return String(focusDate.getFullYear());
  }
  const start = getDecadeStart(focusDate.getFullYear());
  return `${start} – ${start + 9}`;
}

export function addDays(date: Date, amount: number): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + amount,
    date.getHours(),
    date.getMinutes(),
    date.getSeconds(),
    date.getMilliseconds(),
  );
}

export function combineDateAndTime(
  datePart: Date,
  hours: number,
  minutes: number,
): Date {
  return new Date(
    datePart.getFullYear(),
    datePart.getMonth(),
    datePart.getDate(),
    hours,
    minutes,
    0,
    0,
  );
}

export function buildDayCells(
  focusDate: Date,
  selected: Date | null | undefined,
  minDate?: Date,
  maxDate?: Date,
): CalendarCell[] {
  const year = focusDate.getFullYear();
  const month = focusDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay(); // 0 = Sunday
  const gridStart = new Date(year, month, 1 - startOffset);
  const today = startOfDay(new Date());
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 42; i += 1) {
    const date = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i,
    );
    cells.push({
      date,
      label: String(date.getDate()),
      inCurrentUnit: date.getMonth() === month,
      disabled: isDateDisabled(date, minDate, maxDate),
      isToday: isSameDay(date, today),
      isSelected: selected ? isSameDay(date, selected) : false,
    });
  }

  return cells;
}

export function buildMonthCells(
  focusDate: Date,
  selected: Date | null | undefined,
  minDate?: Date,
  maxDate?: Date,
): CalendarCell[] {
  const year = focusDate.getFullYear();
  const today = startOfDay(new Date());

  return MONTH_SHORT_LABELS.map((label, month) => {
    const date = new Date(year, month, 1);
    return {
      date,
      label,
      inCurrentUnit: true,
      disabled: isMonthDisabled(year, month, minDate, maxDate),
      isToday: today.getFullYear() === year && today.getMonth() === month,
      isSelected: selected
        ? selected.getFullYear() === year && selected.getMonth() === month
        : false,
    };
  });
}

export function buildYearCells(
  focusDate: Date,
  selected: Date | null | undefined,
  minDate?: Date,
  maxDate?: Date,
): CalendarCell[] {
  const decadeStart = getDecadeStart(focusDate.getFullYear());
  // Show 12 years: one before decade, decade (10), one after
  const startYear = decadeStart - 1;
  const today = startOfDay(new Date());
  const cells: CalendarCell[] = [];

  for (let i = 0; i < 12; i += 1) {
    const year = startYear + i;
    const date = new Date(year, 0, 1);
    cells.push({
      date,
      label: String(year),
      inCurrentUnit: year >= decadeStart && year <= decadeStart + 9,
      disabled: isYearDisabled(year, minDate, maxDate),
      isToday: today.getFullYear() === year,
      isSelected: selected ? selected.getFullYear() === year : false,
    });
  }

  return cells;
}
