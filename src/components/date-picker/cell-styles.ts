import type { CalendarCell } from "./types";

export function cellButtonClass(
  cell: CalendarCell,
  size: "day" | "month" | "year",
): string {
  const base =
    size === "day"
      ? "h-9 w-full rounded-lg text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
      : "h-14 w-full rounded-xl text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500";

  if (cell.disabled) {
    return `${base} cursor-not-allowed text-zinc-300 dark:text-zinc-600`;
  }

  if (cell.isSelected) {
    return `${base} bg-sky-600 text-white shadow-sm hover:bg-sky-500`;
  }

  if (cell.isToday) {
    return `${base} bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-300 hover:bg-sky-100 dark:bg-sky-950 dark:text-sky-100 dark:ring-sky-700 dark:hover:bg-sky-900`;
  }

  if (!cell.inCurrentUnit) {
    return `${base} text-zinc-400 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:bg-zinc-800`;
  }

  return `${base} text-zinc-800 hover:bg-zinc-100 dark:text-zinc-100 dark:hover:bg-zinc-800`;
}
