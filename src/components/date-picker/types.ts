export type ViewLevel = "day" | "month" | "year" | "time";

export type DatePickerProps = {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  /** When true (default), selecting a day opens the time view. */
  enableTime?: boolean;
  /** Minute step for the time picker (default 5). */
  minuteStep?: number;
  /** 12-hour clock when time is enabled (default true). */
  use12Hour?: boolean;
  className?: string;
};

export type CalendarCell = {
  date: Date;
  label: string;
  inCurrentUnit: boolean;
  disabled: boolean;
  isToday: boolean;
  isSelected: boolean;
};
