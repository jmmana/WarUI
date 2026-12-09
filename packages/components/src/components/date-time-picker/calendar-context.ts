/** What custom header, navigation and footer content can read and do. */
export interface WarDateTimePickerCalendarContext {
  /** First day shown, `yyyy-MM-dd`. */
  viewDate: string;
  view: string;
  value: unknown;
  canPrevious: boolean;
  canNext: boolean;
  previous: () => void;
  next: () => void;
  goTo: (year: number, month: number) => boolean;
  /** Selects a day; false when the day is not allowed. */
  setValue: (day: string) => boolean;
  clear: () => void;
  close: () => void;
}
