"use client";

import { useEffect, useMemo, useRef } from "react";

export type TimeValue = {
  hours: number; // 0–23
  minutes: number; // 0–59
};

export type TimePickerProps = {
  value?: TimeValue | null;
  defaultValue?: TimeValue;
  onChange?: (time: TimeValue) => void;
  /** Minute increments (default 5). */
  minuteStep?: number;
  /** 12-hour clock with AM/PM (default true). */
  use12Hour?: boolean;
  className?: string;
};

function clampMinutes(minutes: number, step: number): number {
  const safeStep = step > 0 ? step : 5;
  const stepped = Math.round(minutes / safeStep) * safeStep;
  if (stepped >= 60) return Math.max(0, 60 - safeStep);
  if (stepped < 0) return 0;
  return stepped;
}

function toDisplayHour(hours24: number, use12Hour: boolean): number {
  if (!use12Hour) return hours24;
  const h = hours24 % 12;
  return h === 0 ? 12 : h;
}

function to24Hour(displayHour: number, isPm: boolean, use12Hour: boolean): number {
  if (!use12Hour) return displayHour;
  const base = displayHour % 12;
  return isPm ? base + 12 : base;
}

function pad2(n: number): string {
  return n.toString().padStart(2, "0");
}

function scrollActiveIntoColumn(list: HTMLElement | null) {
  if (!list) return;
  const active = list.querySelector<HTMLElement>('[data-active="true"]');
  if (!active) return;
  const top =
    active.offsetTop - list.clientHeight / 2 + active.clientHeight / 2;
  list.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
}

export function formatTimeValue(time: TimeValue, use12Hour = true): string {
  if (!use12Hour) {
    return `${pad2(time.hours)}:${pad2(time.minutes)}`;
  }
  const period = time.hours >= 12 ? "PM" : "AM";
  return `${toDisplayHour(time.hours, true)}:${pad2(time.minutes)} ${period}`;
}

export function timeFromDate(date: Date, minuteStep = 5): TimeValue {
  return {
    hours: date.getHours(),
    minutes: clampMinutes(date.getMinutes(), minuteStep),
  };
}

export function applyTimeToDate(date: Date, time: TimeValue): Date {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    time.hours,
    time.minutes,
    0,
    0,
  );
}

/**
 * Simple scrollable hour / minute picker. Usable standalone or inside DatePicker.
 */
export function TimePicker({
  value,
  defaultValue = { hours: 12, minutes: 0 },
  onChange,
  minuteStep = 5,
  use12Hour = true,
  className = "",
}: TimePickerProps) {
  const time = value ?? defaultValue;
  const isPm = time.hours >= 12;
  const displayHour = toDisplayHour(time.hours, use12Hour);
  const hourListRef = useRef<HTMLDivElement>(null);
  const minuteListRef = useRef<HTMLDivElement>(null);

  const hours = useMemo(() => {
    if (use12Hour) {
      return Array.from({ length: 12 }, (_, i) => i + 1);
    }
    return Array.from({ length: 24 }, (_, i) => i);
  }, [use12Hour]);

  const minutes = useMemo(() => {
    const safeStep = minuteStep > 0 ? minuteStep : 5;
    const list: number[] = [];
    for (let m = 0; m < 60; m += safeStep) list.push(m);
    return list;
  }, [minuteStep]);

  // Keep the active hour/minute visible inside its column (avoid page jump).
  useEffect(() => {
    scrollActiveIntoColumn(hourListRef.current);
  }, [displayHour, use12Hour]);

  useEffect(() => {
    scrollActiveIntoColumn(minuteListRef.current);
  }, [time.minutes, minuteStep]);

  function emit(next: TimeValue) {
    onChange?.(next);
  }

  function selectHour(h: number) {
    emit({
      hours: to24Hour(h, isPm, use12Hour),
      minutes: clampMinutes(time.minutes, minuteStep),
    });
  }

  function selectMinute(m: number) {
    emit({
      hours: time.hours,
      minutes: clampMinutes(m, minuteStep),
    });
  }

  function selectPeriod(pm: boolean) {
    if (!use12Hour) return;
    const display = toDisplayHour(time.hours, true);
    emit({
      hours: to24Hour(display, pm, true),
      minutes: clampMinutes(time.minutes, minuteStep),
    });
  }

  const columnClass =
    "flex max-h-48 flex-col gap-1 overflow-y-auto rounded-xl bg-zinc-50 p-1.5 dark:bg-zinc-800/60";
  const itemBase =
    "w-full rounded-lg px-3 py-2 text-center text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500";
  const itemIdle =
    "text-zinc-900 hover:bg-white dark:text-zinc-100 dark:hover:bg-zinc-700";
  const itemActive = "bg-sky-600 text-white shadow-sm hover:bg-sky-500";

  return (
    <div
      className={`w-full ${className}`}
      role="group"
      aria-label="Time picker"
    >
      <div className="mb-3 text-center text-2xl font-semibold tabular-nums tracking-tight text-zinc-900 dark:text-zinc-50">
        {formatTimeValue(time, use12Hour)}
      </div>

      <div
        className={`grid gap-2 ${use12Hour ? "grid-cols-[1fr_1fr_auto]" : "grid-cols-2"}`}
      >
        <div
          ref={hourListRef}
          className={columnClass}
          role="listbox"
          aria-label="Hour"
        >
          {hours.map((h) => {
            const active = h === displayHour;
            return (
              <button
                key={h}
                type="button"
                role="option"
                aria-selected={active}
                data-active={active ? "true" : undefined}
                onClick={() => selectHour(h)}
                className={`${itemBase} ${active ? itemActive : itemIdle}`}
              >
                {use12Hour ? h : pad2(h)}
              </button>
            );
          })}
        </div>

        <div
          ref={minuteListRef}
          className={columnClass}
          role="listbox"
          aria-label="Minute"
        >
          {minutes.map((m) => {
            const active = m === clampMinutes(time.minutes, minuteStep);
            return (
              <button
                key={m}
                type="button"
                role="option"
                aria-selected={active}
                data-active={active ? "true" : undefined}
                onClick={() => selectMinute(m)}
                className={`${itemBase} ${active ? itemActive : itemIdle}`}
              >
                {pad2(m)}
              </button>
            );
          })}
        </div>

        {use12Hour && (
          <div
            className="flex flex-col gap-1.5 rounded-xl bg-zinc-50 p-1.5 dark:bg-zinc-800/60"
            role="group"
            aria-label="AM or PM"
          >
            <button
              type="button"
              aria-pressed={!isPm}
              onClick={() => selectPeriod(false)}
              className={`${itemBase} ${!isPm ? itemActive : itemIdle}`}
            >
              AM
            </button>
            <button
              type="button"
              aria-pressed={isPm}
              onClick={() => selectPeriod(true)}
              className={`${itemBase} ${isPm ? itemActive : itemIdle}`}
            >
              PM
            </button>
          </div>
        )}
      </div>
    </div>
  );
}