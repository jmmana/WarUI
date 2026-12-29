/** Renders the input field, clear button and trigger of the date-time-picker. */
import { handleCopy } from './date-time-picker-paste.js';
import { getKeepsDate } from './date-time-picker-text-input.js';
import { getNativeLimits } from './date-time-picker-native-input.js';
import { handleCausedOpen } from './date-time-picker-keyboard-open.js';
import { isOpenBlocked } from './date-time-picker-form-state.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getShowsProblem } from './date-time-picker-validation.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { getMultiplePeriods, handlePeriodText } from './date-time-picker-periods.js';
import { formatDay, formatMs } from './date-time-picker-formatting.js';
import { handleRangeText } from './date-time-picker-range-values.js';
import { renderRangeInputs } from './date-time-picker-range-render.js';
import { getSegmented, renderSegments } from './date-time-picker-segments.js';
import { getNative, handleAccessibleName, handleAutoPlaceholder, handleNativeType, handleNativeValue } from './date-time-picker-native-input.js';

type PickerProblem = ReturnType<typeof import('./date-time-picker-validation.js').handleProblem>;

/** Tells whether the field shows the invalid state. */
export function isFieldInvalid(host: DateTimePickerHost, problem: PickerProblem): boolean {
  const validity = host.model?.validity;
  const ranged = getSelectionMode(host) === 'range';
  return (
    host.invalid ||
    !!host.formError ||
    (getShowsProblem(host) &&
      (problem !== undefined ||
        (host.submitted && validity?.valueMissing === true) ||
        (!ranged &&
          (validity?.badInput === true ||
            validity?.rangeUnderflow === true ||
            validity?.rangeOverflow === true))))
  );
}

/** Returns the text shown in the input. */
export function getInputText(host: DateTimePickerHost): string {
  const model = host.model;
  return (
    host.editing ??
    (getMultiple(host)
      ? host.getSelectedDates()
          .map((d) =>
            getMultiplePeriods(host) ? handlePeriodText(host, d) : formatDay(host, d),
          )
          .join(', ')
      : getSelectionMode(host) === 'range'
        ? handleRangeText(host)
        : (model?.invalid?.text ?? formatMs(host, model?.displayMs ?? null)))
  );
}

/** Renders the native date input. */
function renderNativeInput(host: DateTimePickerHost, invalid: boolean, inputId: string, describedBy: string | undefined, errorId?: string) {
  return html`<input
    part="input"
    id=${inputId}
    type=${handleNativeType(host)}
    min=${ifDefined(getNativeLimits(host).min)}
    max=${ifDefined(getNativeLimits(host).max)}
    step=${ifDefined(getNativeLimits(host).step)}
    aria-label=${ifDefined(handleAccessibleName(host))}
    aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
    aria-required=${ifDefined(host.required ? 'true' : undefined)}
    aria-errormessage=${ifDefined(errorId)}
    aria-describedby=${ifDefined(describedBy)}
    .value=${handleNativeValue(host, host.model?.displayMs ?? null)}
    ?disabled=${host.off}
    ?readonly=${host.readonly}
    @change=${host.onNativeChange}
  />`;
}

/** The text field is a combobox only when it opens a popup. */
function isPopupCombobox(host: DateTimePickerHost): boolean {
  return host.display === 'popup';
}

/** Renders the typed text input. */
function renderTextInput(host: DateTimePickerHost, invalid: boolean, inputId: string, describedBy: string | undefined, panelId?: string, errorId?: string) {
  return html`<input
    part="input"
    id=${inputId}
    type="text"
    aria-label=${ifDefined(handleAccessibleName(host))}
    aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
    aria-required=${ifDefined(host.required ? 'true' : undefined)}
    aria-errormessage=${ifDefined(errorId)}
    role=${ifDefined(isPopupCombobox(host) ? 'combobox' : undefined)}
    aria-haspopup=${ifDefined(host.display === 'popup' ? 'dialog' : undefined)}
    aria-expanded=${ifDefined(isPopupCombobox(host) ? String(host.open) : undefined)}
    aria-controls=${ifDefined(isPopupCombobox(host) ? panelId : undefined)}
    autocomplete=${host.autocomplete}
    dir=${ifDefined(host.inputDir)}
    inputmode=${ifDefined(host.pickerOnly ? 'none' : host.inputModeHint)}
    enterkeyhint=${ifDefined(host.enterKeyHint || undefined)}
    aria-describedby=${ifDefined(describedBy)}
    placeholder=${host.placeholder === 'auto' ? handleAutoPlaceholder(host) : host.placeholder}
    .value=${getInputText(host)}
    ?disabled=${host.off}
    ?readonly=${getMultiple(host) || host.readonly || !host.allowTyping || !host.inputEditable || !!host.pickerOnly}
    @input=${host.onInput}
    @compositionend=${host.onInput}
    @focus=${host.onInputFocus}
    @keydown=${host.onKeydown}
    @blur=${host.onBlur}
    @paste=${host.onPaste}
    @copy=${handleCopy}
    @click=${host.onInputClick}
  />`;
}

/** Renders the range inputs, segments, native input or text input. */
export function renderField(host: DateTimePickerHost, invalid: boolean, inputId: string, describedBy: string | undefined, panelId?: string, errorId?: string) {
  if (getSelectionMode(host) === 'range' && host.rangeInputs) return renderRangeInputs(host);
  if (getSegmented(host)) return renderSegments(host, invalid, describedBy);
  if (getNative(host)) return renderNativeInput(host, invalid, inputId, describedBy, errorId);
  return renderTextInput(host, invalid, inputId, describedBy, panelId, errorId);
}

/** Tells whether the clear button is shown. */
export function canShowClear(host: DateTimePickerHost): boolean {
  const model = host.model;
  return !!(
    host.clearable &&
    model &&
    !host.locked &&
    (host.clearButtonVisibility === 'always' ||
      (getMultiple(host)
        ? !!host.selectedDates?.length
        : getSelectionMode(host) === 'range'
          ? !!host.rangeValue?.start
          : !model.isEmpty))
  );
}

/** Renders the clear button. */
export function renderClearButton(host: DateTimePickerHost) {
  return html`<button
    part="clear"
    type="button"
    data-visibility=${host.clearButtonVisibility}
    aria-label=${host.clearButtonLabel ?? host.ariaLabels?.clear ?? (getKeepsDate(host) ? host.getUi('clearTime', 'Clear time') : host.getUi('clear', 'Clear'))}
    @click=${host.onClear}
  >
    ${host.icons?.clear ?? '×'}
  </button>`;
}

/** Renders the trigger button that opens the popup. */
export function renderTriggerButton(host: DateTimePickerHost, panelId: string) {
  const selected = host.model?.displayMs ?? null;
  const triggerName =
    host.triggerAriaLabel ??
    host.ariaLabels?.trigger ??
    host.getUi('open', 'Open calendar');
  return html`<button
    part="trigger"
    type="button"
    aria-label=${selected === null ? triggerName : `${triggerName}, ${formatMs(host, selected)}`}
    aria-haspopup="dialog"
    aria-expanded=${host.open ? 'true' : 'false'}
    aria-controls=${panelId}
    ?disabled=${isOpenBlocked(host)}
    @click=${(event: MouseEvent) => {
      host.pendingFocus = !host.open;
      // Enter and Space click with no pointer: `detail` is 0.
      if (event.isTrusted && event.detail === 0)
        handleCausedOpen(host, 'keyboard', () => host.toggle());
      else host.toggle();
    }}
  >
    ${host.icons?.trigger ?? '▾'}
  </button>`;
}
