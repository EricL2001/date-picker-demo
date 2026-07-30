"use client";

import { WEEKDAY_LABELS } from "./date-utils";
import type { CalendarCell } from "./types";
import { cellButtonClass } from "./cell-styles";

type DayViewProps = {
  cells: CalendarCell[];
  onSelectDay: (date: Date) => void;
};

export function DayView({ cells, onSelectDay }: DayViewProps) {
  return (
    <div>
      <div className="mb-1 grid grid-cols-7 gap-1">
        {WEEKDAY_LABELS.map((day) => (
          <div
            key={day}
            className="py-1 text-center text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            aria-hidden="true"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1" role="grid" aria-label="Days">
        {cells.map((cell) => {
          const key = `${cell.date.getFullYear()}-${cell.date.getMonth()}-${cell.date.getDate()}`;
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              disabled={cell.disabled}
              aria-label={cell.date.toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
              aria-selected={cell.isSelected}
              aria-current={cell.isToday ? "date" : undefined}
              onClick={() => onSelectDay(cell.date)}
              className={cellButtonClass(cell, "day")}
            >
              {cell.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}