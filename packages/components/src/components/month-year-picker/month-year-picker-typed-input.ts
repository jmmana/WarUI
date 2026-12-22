import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type * as TypedCommit from './month-year-picker-typed-commit.js';

/** Selects the typed period; the code that reads it loads with `editable`. */
export function applyTypedInput(host: MonthYearPickerHost): void {
  host.feature<typeof TypedCommit>('editable')?.applyTypedInput(host);
}

/** Executes _markInvalidInput for WarMonthYearPicker. */
export function _markInvalidInput(
  host: MonthYearPickerHost,
  raw: string,
  reason: string,
): void {
  host._inputInvalid = true;
  host._invalidMessage = reason;
  host._emit('war-invalid-input', { raw, reason });
}
/** Executes _handleInputKeyDown for WarMonthYearPicker. */
export function _handleInputKeyDown(
  host: MonthYearPickerHost,
  event: KeyboardEvent,
): void {
  if (event.key === 'Enter') {
    if (host.editable) {
      event.preventDefault();
      applyTypedInput(host);
    } else {
      event.preventDefault();
      if (host.open) host.hide('toggle');
      else host.show();
    }
  } else if (event.key === 'Escape' && host.open) {
    event.preventDefault();
    host.hide('escape');
  } else if (event.key === 'ArrowDown' && !host.open) {
    event.preventDefault();
    host.show();
  }
}
