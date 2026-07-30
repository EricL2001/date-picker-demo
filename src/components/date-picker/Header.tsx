"use client";

import type { ViewLevel } from "./types";

type HeaderProps = {
  label: string;
  viewLevel: ViewLevel;
  onZoomOut: () => void;
  onPrevious: () => void;
  onNext: () => void;
  showNav?: boolean;
};

export function Header({
  label,
  viewLevel,
  onZoomOut,
  onPrevious,
  onNext,
  showNav = true,
}: HeaderProps) {
  const canZoomOut = viewLevel !== "year";
  const prevLabel =
    viewLevel === "time"
      ? "Previous day"
      : viewLevel === "day"
        ? "Previous month"
        : viewLevel === "month"
          ? "Previous year"
          : "Previous decade";
  const nextLabel =
    viewLevel === "time"
      ? "Next day"
      : viewLevel === "day"
        ? "Next month"
        : viewLevel === "month"
          ? "Next year"
          : "Next decade";

  return (
    <div className="mb-3 flex items-center gap-1">
      {showNav ? (
        <button
          type="button"
          onClick={onPrevious}
          aria-label={prevLabel}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronLeft />
        </button>
      ) : (
        <div className="h-9 w-9" aria-hidden="true" />
      )}

      {canZoomOut ? (
        <button
          type="button"
          onClick={onZoomOut}
          aria-label={`Zoom out from ${label}`}
          className="flex-1 rounded-lg px-2 py-2 text-center text-sm font-semibold text-zinc-900 transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-zinc-50 dark:hover:bg-zinc-800"
        >
          {label}
        </button>
      ) : (
        <div className="flex-1 px-2 py-2 text-center text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {label}
        </div>
      )}

      {showNav ? (
        <button
          type="button"
          onClick={onNext}
          aria-label={nextLabel}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-700 transition hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronRight />
        </button>
      ) : (
        <div className="h-9 w-9" aria-hidden="true" />
      )}
    </div>
  );
}

function ChevronLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 3.5 5.5 8 10 12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 3.5 10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}