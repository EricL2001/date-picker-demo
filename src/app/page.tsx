"use client";

import { useMemo, useState } from "react";
import { DatePicker } from "@/components/date-picker";

export default function Home() {
  const [selected, setSelected] = useState<Date | null>(() => {
    const d = new Date();
    d.setSeconds(0, 0);
    return d;
  });
  const [pickerKey, setPickerKey] = useState(0);
  const [limitRange, setLimitRange] = useState(false);

  const minDate = useMemo(() => {
    if (!limitRange) return undefined;
    const d = new Date();
    d.setMonth(d.getMonth() - 2);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [limitRange]);

  const maxDate = useMemo(() => {
    if (!limitRange) return undefined;
    const d = new Date();
    d.setDate(d.getDate() + 90);
    d.setHours(23, 59, 59, 999);
    return d;
  }, [limitRange]);

  const formatted = selected
    ? selected.toLocaleString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "None";

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-zinc-50 to-zinc-100 px-4 py-16 dark:from-zinc-950 dark:to-black">
      <main className="flex w-full max-w-lg flex-col items-center gap-8">
        <header className="text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-wider text-sky-600 dark:text-sky-400">
            Demo
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Zoomable Date & Time Picker
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            Zoom year → month → day, then pick a time. Click the header to zoom
            out at any level.
          </p>
        </header>

        <DatePicker
          key={pickerKey}
          value={selected}
          onChange={setSelected}
          minDate={minDate}
          maxDate={maxDate}
          enableTime
        />

        <section
          className={`w-full max-w-sm rounded-2xl border p-4 shadow-sm transition-colors ${
            selected
              ? "border-sky-300 bg-gradient-to-br from-sky-50 via-white to-indigo-50 dark:border-sky-700 dark:from-sky-950 dark:via-zinc-900 dark:to-indigo-950"
              : "border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p
                className={`text-xs font-medium uppercase tracking-wide ${
                  selected
                    ? "text-sky-700 dark:text-sky-300"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                Selected date & time
              </p>
              <p
                className={`mt-1 text-base font-semibold ${
                  selected
                    ? "text-sky-950 dark:text-sky-50"
                    : "text-zinc-900 dark:text-zinc-50"
                }`}
              >
                {formatted}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setPickerKey((k) => k + 1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
                selected
                  ? "border-sky-200 bg-white/80 text-sky-800 hover:bg-white dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-100 dark:hover:bg-sky-900"
                  : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
              }`}
            >
              Clear
            </button>
          </div>

          <label
            className={`mt-4 flex cursor-pointer items-center gap-2 text-sm ${
              selected
                ? "text-sky-900 dark:text-sky-100"
                : "text-zinc-700 dark:text-zinc-300"
            }`}
          >
            <input
              type="checkbox"
              checked={limitRange}
              onChange={(e) => setLimitRange(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-sky-600 focus:ring-sky-500"
            />
            Limit selectable range (~2 months back to 90 days ahead)
          </label>
        </section>
      </main>
    </div>
  );
}