/** Errors thrown by the picker methods of the event catalogue. */
export type WarDateTimeMethodErrorCode =
  | 'not-mounted' | 'disabled' | 'read-only' | 'prevented' | 'invalid-date' | 'out-of-range'
  | 'target-unavailable' | 'not-focusable' | 're-entrancy-limit';

/** A refused method call, with a stable `code`. */
export class WarDateTimePickerError extends Error {
  constructor(readonly code: WarDateTimeMethodErrorCode) {
    super(`war-date-time-picker: ${code}`);
    this.name = 'WarDateTimePickerError';
  }
}
