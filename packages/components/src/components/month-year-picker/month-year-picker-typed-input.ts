import { loadFeature } from '../../base/features.js';
import type { MonthYearPickerHost } from './month-year-picker-host.js';
import type * as TypedCommit from './month-year-picker-typed-commit.js';

/** The typed text committed while the `editable` code was still loading. */
const pendingText = new WeakMap<MonthYearPickerHost, string>();

/** Applies the queued text once the code arrives, or marks it invalid if it cannot. */
async function applyPendingInput(host: MonthYearPickerHost): Promise<void> {
  const feature = await loadFeature<typeof TypedCommit>(host, 'editable');
  const text = pendingText.get(host)!;
  pendingText.delete(host);
  // A newer value or more typing replaced it; that one has its own commit.
  if (host._inputText !== text) return;
  if (feature) feature.applyTypedInput(host);
  else _markInvalidInput(host, text, 'The typed value could not be read');
}

/** Selects the typed period; the code that reads it loads with `editable`. */
export function applyTypedInput(host: MonthYearPickerHost): void {
  const feature = host.feature<typeof TypedCommit>('editable');
  if (feature) return feature.applyTypedInput(host);
  const isQueued = pendingText.has(host);
  pendingText.set(host, host._inputText);
  if (!isQueued) void applyPendingInput(host);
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
