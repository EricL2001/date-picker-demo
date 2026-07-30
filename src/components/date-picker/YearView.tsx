"use client";

import type { CalendarCell } from "./types";
import { cellButtonClass } from "./cell-styles";

type YearViewProps = {
  cells: CalendarCell[];
  onSelectYear: (date: Date) => void;
};

export function YearView({ cells, onSelectYear }: YearViewProps) {
  return (
    <div className="grid grid-cols-3 gap-2" role="grid" aria-label="Years">
      {cells.map((cell) => (
        <button
                key={cell.date.getFullYear()}
          type="button"
          role="gridcell"
          disabled={cell.disabled}
          aria-label={cell.label}
          aria-selected={cell.isSelected}
          aria-current={cell.isToday ? "date" : undefined}
          onClick={() => onSelectYear(cell.date)}
          className={cellButtonClass(cell, "year")}
        >
          {cell.label}
        </button>
      ))}
    </div>
  );
}
