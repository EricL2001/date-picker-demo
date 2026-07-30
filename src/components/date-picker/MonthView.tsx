"use client";

import type { CalendarCell } from "./types";
import { cellButtonClass } from "./cell-styles";

type MonthViewProps = {
  cells: CalendarCell[];
  onSelectMonth: (date: Date) => void;
};

export function MonthView({ cells, onSelectMonth }: MonthViewProps) {
  return (
    <div className="grid grid-cols-3 gap-2" role="grid" aria-label="Months">
      {cells.map((cell) => (
        <button
                key={`${cell.date.getFullYear()}-${cell.date.getMonth()}`}
          type="button"
          role="gridcell"
          disabled={cell.disabled}
          aria-label={cell.date.toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
          aria-selected={cell.isSelected}
          aria-current={cell.isToday ? "date" : undefined}
          onClick={() => onSelectMonth(cell.date)}
          className={cellButtonClass(cell, "month")}
        >
          {cell.label}
        </button>
      ))}
    </div>
  );
}
