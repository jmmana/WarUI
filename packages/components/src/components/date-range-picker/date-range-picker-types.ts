/** Two plain ISO dates, `YYYY-MM-DD`; an end not chosen yet is `''`. */
export interface WarDateRangePickerValue {
  start: string;
  end: string;
}

/** A quick range offered beside the calendar. */
export interface WarDateRangePickerPreset {
  label: string;
  /** The range, or a function that gives it when the calendar is shown. */
  range: WarDateRangePickerValue | (() => WarDateRangePickerValue);
}
