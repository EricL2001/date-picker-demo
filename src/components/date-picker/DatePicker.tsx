"use client";

import { useMemo, useState } from "react";
import {
  addDays,
  addMonths,
  addYears,
  buildDayCells,
  buildMonthCells,
  buildYearCells,
  combineDateAndTime,
  formatHeaderLabel,
  isDateDisabled,
  isSameDay,
  startOfDay,
} from "./date-utils";
import { DayView } from "./DayView";
import { Header } from "./Header";
import { MonthView } from "./MonthView";
import {
  TimePicker,
  applyTimeToDate,
  timeFromDate,
  type TimeValue,
} from "./TimePicker";
import { YearView } from "./YearView";
import type { DatePickerProps, ViewLevel } from "./types";

function initialFocus(
  value: Date | null | undefined,
  defaultValue: Date | null | undefined,
) {
  const base = value ?? defaultValue ?? new Date();
  return startOfDay(base);
}

export function DatePicker({
  value,
  defaultValue = null,
  onChange,
  minDate,
  maxDate,
  enableTime = true,
  minuteStep = 5,
  use12Hour = true,
  className = "",
}: DatePickerProps) {
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<Date | null>(
    defaultValue ? new Date(defaultValue.getTime()) : null,
  );

  const committed = isControlled ? (value ?? null) : uncontrolledValue;

  const [draft, setDraft] = useState<Date | null>(null);
  const selected = draft ?? committed;

  const [viewLevel, setViewLevel] = useState<ViewLevel>("day");
  const [focusDate, setFocusDate] = useState<Date>(() =>
    initialFocus(value, defaultValue),
  );

  const headerFocus =
    viewLevel === "time" && selected ? startOfDay(selected) : focusDate;
  const headerLabel = formatHeaderLabel(viewLevel, headerFocus);

  const dayCells = useMemo(
    () => buildDayCells(focusDate, selected, minDate, maxDate),
    [focusDate, selected, minDate, maxDate],
  );
  const monthCells = useMemo(
    () => buildMonthCells(focusDate, selected, minDate, maxDate),
    [focusDate, selected, minDate, maxDate],
  );
  const yearCells = useMemo(
    () => buildYearCells(focusDate, selected, minDate, maxDate),
    [focusDate, selected, minDate, maxDate],
  );

  const timeValue: TimeValue = useMemo(() => {
    if (selected) return timeFromDate(selected, minuteStep);
    return { hours: 12, minutes: 0 };
  }, [selected, minuteStep]);

  function commit(date: Date) {
    const next = clampDateTime(date, minDate, maxDate);
    if (!isControlled) setUncontrolledValue(next);
    onChange?.(next);
    return next;
  }

  function zoomOut() {
    if (viewLevel === "time") {
      setDraft(null);
      setViewLevel("day");
    } else if (viewLevel === "day") setViewLevel("month");
    else if (viewLevel === "month") setViewLevel("year");
  }

  function shiftTimeDay(delta: number) {
    const base = selected ? startOfDay(selected) : focusDate;
    for (let i = 1; i <= 366 * 2; i += 1) {
      const candidate = startOfDay(addDays(base, delta * i));
      if (!isDateDisabled(candidate, minDate, maxDate)) {
        const next = combineDateAndTime(
          candidate,
          timeValue.hours,
          timeValue.minutes,
        );
        setDraft(next);
        setFocusDate(
          new Date(candidate.getFullYear(), candidate.getMonth(), 1),
        );
        return;
      }
    }
  }

  function goPrevious() {
    if (viewLevel === "time") shiftTimeDay(-1);
    else if (viewLevel === "day") setFocusDate((d) => addMonths(d, -1));
    else if (viewLevel === "month") setFocusDate((d) => addYears(d, -1));
    else setFocusDate((d) => addYears(d, -10));
  }

  function goNext() {
    if (viewLevel === "time") shiftTimeDay(1);
    else if (viewLevel === "day") setFocusDate((d) => addMonths(d, 1));
    else if (viewLevel === "month") setFocusDate((d) => addYears(d, 1));
    else setFocusDate((d) => addYears(d, 10));
  }

  function handleSelectYear(date: Date) {
    setFocusDate(new Date(date.getFullYear(), focusDate.getMonth(), 1));
    setViewLevel("month");
  }

  function handleSelectMonth(date: Date) {
    setFocusDate(new Date(date.getFullYear(), date.getMonth(), 1));
    setViewLevel("day");
  }

  function handleSelectDay(date: Date) {
    const day = startOfDay(date);
    setFocusDate(new Date(day.getFullYear(), day.getMonth(), 1));

    if (!enableTime) {
      setDraft(null);
      commit(day);
      return;
    }

    const hours =
      committed && isSameDay(committed, day)
        ? committed.getHours()
        : selected
          ? selected.getHours()
          : 12;
    const minutes =
      committed && isSameDay(committed, day)
        ? committed.getMinutes()
        : selected
          ? selected.getMinutes()
          : 0;

    const snapped = timeFromDate(
      combineDateAndTime(day, hours, minutes),
      minuteStep,
    );
    setDraft(combineDateAndTime(day, snapped.hours, snapped.minutes));
    setViewLevel("time");
  }

  function handleTimeChange(time: TimeValue) {
    const day = selected ? startOfDay(selected) : startOfDay(focusDate);
    setDraft(applyTimeToDate(day, time));
  }

  function finalizeTime() {
    const base =
      draft ??
      (selected
        ? applyTimeToDate(selected, timeValue)
        : combineDateAndTime(focusDate, timeValue.hours, timeValue.minutes));
    const snapped = timeFromDate(base, minuteStep);
    const finalDate = combineDateAndTime(base, snapped.hours, snapped.minutes);
    const committedDate = commit(finalDate);
    setDraft(null);
    setFocusDate(startOfDay(committedDate));
    setViewLevel("day");
  }

  const hint =
    viewLevel === "time"
      ? "Adjust the time, then press Done to confirm"
      : enableTime
        ? "Click the title to zoom out · pick a day to choose a time"
        : "Click the title to zoom out · click a cell to zoom in or pick a day";

  return (
    <div
      className={`w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 ${className}`}
      role="group"
      aria-label={enableTime ? "Date and time picker" : "Date picker"}
    >
      <Header
        label={headerLabel}
        viewLevel={viewLevel}
        onZoomOut={zoomOut}
        onPrevious={goPrevious}
        onNext={goNext}
      />

      {viewLevel === "day" && (
        <DayView cells={dayCells} onSelectDay={handleSelectDay} />
      )}
      {viewLevel === "month" && (
        <MonthView cells={monthCells} onSelectMonth={handleSelectMonth} />
      )}
      {viewLevel === "year" && (
        <YearView cells={yearCells} onSelectYear={handleSelectYear} />
      )}
      {viewLevel === "time" && (
        <div className="space-y-3">
          <TimePicker
            value={timeValue}
            onChange={handleTimeChange}
            minuteStep={minuteStep}
            use12Hour={use12Hour}
          />
          {selected && (
            <p className="text-center text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {selected.toLocaleString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
              {draft ? (
                <span className="ml-1 text-xs font-normal text-amber-600 dark:text-amber-400">
                  (not confirmed)
                </span>
              ) : null}
            </p>
          )}
          <button
            type="button"
            onClick={finalizeTime}
            className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
          >
            Done
          </button>
        </div>
      )}

      <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400">
        {hint}
      </p>
    </div>
  );
}

function clampDateTime(date: Date, minDate?: Date, maxDate?: Date): Date {
  let next = new Date(date.getTime());
  if (minDate && next.getTime() < minDate.getTime()) {
    next = new Date(minDate.getTime());
  }
  if (maxDate && next.getTime() > maxDate.getTime()) {
    next = new Date(maxDate.getTime());
  }
  return next;
}