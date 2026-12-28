import { startOfDay } from '@warlockcode/warui-core/datetime/period';
import { handleSelectedWall } from './date-time-picker-formatting.js';
import { handleCausedOpen, handleCloseKey } from './date-time-picker-keyboard-open.js';
import { isOpenBlocked } from './date-time-picker-form-state.js';
import { handlePanelCall } from './date-time-picker-panel-loader.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { maskDate } from './entry.js';
import { EMPTY_RANGE } from './range-selection.js';
import { handleApi } from './date-time-picker-api-events.js';
import { getSegmented } from './date-time-picker-segments.js';
import { handleBlur, handleRevertEdits } from './date-time-picker-segment-editing.js';
import { handleEnsureEditor, syncEditor } from './date-time-picker-segment-editor.js';
import { applyText, handleTriggers } from './date-time-picker-wall-time.js';
import { parseText } from './date-time-picker-text-parsing.js';
import { handleMarkDirty, syncRefresh } from './date-time-picker-form-state.js';
import { getMultiple, getSelectionMode } from './date-time-picker-multi-select.js';
import { handleCommitRangeText } from './date-time-picker-range-values.js';
import { formatMs } from './date-time-picker-formatting.js';
import { handleWriteDates } from './date-time-picker-day-selection.js';

/** Computes input for WarDateTimePicker. */
export function getInput(host: DateTimePickerHost): HTMLInputElement | null {
  return host.renderRoot.querySelector<HTMLInputElement>('[part=input]');
}

/** Handles onFocusIn callback for WarDateTimePicker. */
export function handleFocusIn(host: DateTimePickerHost): void {
  if (host.relativeTimer !== undefined) host.refreshRelative();
  if (host.editFormat && !host.editFocused) host.editFocused = true;
}

/** Handles onFocusOut callback for WarDateTimePicker. */
export function handleFocusOut(host: DateTimePickerHost, event: FocusEvent): void {
  const next = event.relatedTarget as Node | null;
  if (next && (host.shadowRoot?.contains(next) || host.contains(next)))
    return;
  if (host.editFocused) host.editFocused = false;
  if (host.isTouched) return;
  host.isTouched = true;
  host.toggleAttribute('data-touched', true);
  host.touchedCallback?.();
  host.emit('touched-change', { touched: true });
  host.requestUpdate();
}

/** Executes getInputText for WarDateTimePicker. */
export function getInputText(host: DateTimePickerHost): string {
  const model = handleApi(host, 'getInputText');
  if (getSegmented(host)) return handleEnsureEditor(host)?.text() ?? model.inputText;
  return host.editing ?? host.input?.value ?? model.inputText;
}

/** Executes focus for WarDateTimePicker. */
export function focus(host: DateTimePickerHost, options?: FocusOptions): void {
  // A hidden field cannot take focus: it does once the panel shows it.
  if (host.hasAttribute('data-panel-pending'))
    handlePanelCall(host, () => focus(host, options));
  if (getSegmented(host)) {
    host.renderRoot
      .querySelector<HTMLElement>('[part~=segment][tabindex="0"]')
      ?.focus(options);
    return;
  }
  if (host.input) host.input.focus(options);
  // Without a field the grid is the control: its one tab stop takes the focus.
  else
    host.renderRoot
      .querySelector<HTMLElement>('[data-cell][tabindex="0"]')
      ?.focus(options);
}

/** Executes invalidBlur for WarDateTimePicker. */
export function handleInvalidBlur(host: DateTimePickerHost, text: string): void {
  const model = host.model;
  if (!model) return;
  if (host.invalidOnBlur === 'revert') {
    model.revert();
    host.editing = undefined;
    host.emit('reverted', { value: model.getValue() });
  } else if (host.invalidOnBlur === 'clear') {
    model.clear();
    host.editing = undefined;
    host.say('cleared');
  } else if (getSegmented(host)) {
    model.inputInvalid(text, 'unparseable');
    host.emit('parse-error', { text, reason: 'unparseable' });
    host.say('error', { text });
  }
}

/** Handles onInput callback for WarDateTimePicker. */
export function handleInput(host: DateTimePickerHost, event: Event): void {
  if (host.locked || !host.model || !host.inputEditable || !host.allowTyping)
    return;
  const field = event.target as HTMLInputElement;
  // Half-composed IME text is not a date yet.
  if ((event as InputEvent).isComposing) return;
  const deleting = (event as InputEvent).inputType?.startsWith('delete');
  if (host.mask && !deleting && getSelectionMode(host) !== 'range')
    field.value = maskDate(field.value, host.effectiveFormat);
  const text = field.value;
  host.editing = text;
  host.emit('input-change', { text });
  const ok = applyText(host, text, 'typing', false);
  const t = handleTriggers(host);
  if (ok && t?.includes('complete') && parseText(host, text) !== 'empty')
    host.model.commit();
  syncRefresh(host);
}

/** Confirms or cancels the editor popup on Tab, Enter and Escape. */
function handleEditorModeKey(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (!host.editorMode || !host.open) return false;
  if (event.key === 'Tab' && host.commitOnTab !== false) host.onConfirm();
  else if (event.key === 'Enter') {
    event.preventDefault();
    host.onConfirm();
    return true;
  } else if (event.key === 'Escape') {
    event.preventDefault();
    if (host.escapeAction === 'commit') host.onConfirm();
    else host.onCancel();
    return true;
  }
  return false;
}

/** Undoes or redoes the range with Ctrl or Cmd plus Z or Y. */
function handleRangeUndoKey(host: DateTimePickerHost, event: KeyboardEvent): boolean {
  if (getSelectionMode(host) !== 'range' || host.locked || !(event.ctrlKey || event.metaKey))
    return false;
  const k = event.key.toLowerCase();
  const done =
    k === 'z'
      ? event.shiftKey
        ? host.redo()
        : host.undo()
      : k === 'y' && host.redo();
  if (!done && k !== 'z' && k !== 'y') return false;
  event.preventDefault();
  return true;
}

/** Opens the popup from the keyboard when the key asks for it. */
function handleOpenPopupKey(host: DateTimePickerHost, event: KeyboardEvent, editable: boolean): boolean {
  const opens =
    !isOpenBlocked(host) &&
    host.display === 'popup' &&
    host.openOnKey &&
    (event.key === 'ArrowDown' && event.altKey
      ? true
      : !editable && (event.key === 'Enter' || event.key === ' '));
  if (!opens) return false;
  event.preventDefault();
  host.pendingFocus = true;
  handleCausedOpen(host, 'keyboard', () => host.show());
  return true;
}

/** Cancels a half-picked range or commits the typed range text. */
function handleRangeTextKey(host: DateTimePickerHost, event: KeyboardEvent): void {
  const pending = host.rangeValue?.start && !host.rangeValue.end;
  if (event.key === 'Escape' && pending) host.clearRange();
  if (event.key === 'Enter' && host.editing !== undefined)
    handleCommitRangeText(host, host.editing);
}

/** Commits the typed text on Enter. */
function handleCommitTextKey(host: DateTimePickerHost, model: NonNullable<DateTimePickerHost['model']>): void {
  const text = host.editing;
  if (text !== undefined && !applyText(host, text, 'typing', true))
    handleInvalidBlur(host, text);
  const t = handleTriggers(host);
  if (t === undefined || t.includes('enter')) {
    if (model.commit())
      host.say('commit', { text: formatMs(host, model.displayMs) });
  }
  host.editing = undefined;
  syncRefresh(host);
}

/** Handles onKeydown callback for WarDateTimePicker. */
export function handleKeydown(host: DateTimePickerHost, event: KeyboardEvent): void {
  const model = host.model;
  if (host.off || !model) return;
  if (handleCloseKey(host, event)) return;
  if (handleEditorModeKey(host, event) || handleRangeUndoKey(host, event)) return;
  const editable = !host.locked && host.inputEditable && host.allowTyping;
  if (handleOpenPopupKey(host, event, editable)) return;
  if (host.locked || !editable || getMultiple(host)) return;
  if (getSelectionMode(host) === 'range') return handleRangeTextKey(host, event);
  if (event.key === 'Enter') handleCommitTextKey(host, model);
  else if (event.key === 'Escape' && host.escapeReverts) handleRevertEdits(host);
}

/** Handles onBlur callback for WarDateTimePicker. */
export function handleBlurValue(host: DateTimePickerHost): void {
  if (getMultiple(host)) return;
  if (getSelectionMode(host) === 'range') {
    if (host.editing !== undefined) handleCommitRangeText(host, host.editing);
    return;
  }
  handleBlur(host);
}

/** Handles onLabelClick callback for WarDateTimePicker. */
export function handleLabelClick(host: DateTimePickerHost): void {
  if (getSegmented(host))
    host.renderRoot.querySelector<HTMLElement>('[part=segment]')?.focus();
}

/** Handles onInputFocus callback for WarDateTimePicker. */
export function handleInputFocus(host: DateTimePickerHost, event: FocusEvent): void {
  // Focus coming back from the panel or the buttons must not reopen it.
  const from = event.relatedTarget as Node | null;
  if (from && host.renderRoot.contains(from)) return;
  if (host.openOnFocus && !isOpenBlocked(host)) host.show();
}

/** Handles onInputClick callback for WarDateTimePicker. */
export function handleInputClick(host: DateTimePickerHost): void {
  if (
    (host.openOnInputClick || host.pickerOnly) &&
    !isOpenBlocked(host)
  )
    host.show();
}

/** True when clearing empties only the time: a single date and time with `clearTarget` timeOnly. */
export function getKeepsDate(host: DateTimePickerHost): boolean {
  return host.clearTarget === 'timeOnly' && host.mode === 'datetime' && getSelectionMode(host) !== 'range' && !getMultiple(host);
}

/** Puts the time back to `defaultTime`, or midnight, and keeps the date. */
function handleClearTime(host: DateTimePickerHost): void {
  const wall = handleSelectedWall(host);
  if (wall === undefined) return;
  const [hour, minute] = (host.defaultTime ?? '00:00').split(':').map(Number);
  host.applyWall(startOfDay(wall) + ((hour || 0) * 60 + (minute || 0)) * 60_000, 'selection');
  host.draft = undefined;
  host.editing = undefined;
  host.emit('cleared', {});
  host.say('cleared');
  syncRefresh(host);
}

/** Handles onClear callback for WarDateTimePicker. */
export function handleClearValue(host: DateTimePickerHost): void {
  handleMarkDirty(host);
  if (getKeepsDate(host)) return handleClearTime(host);
  if (getSelectionMode(host) === 'range') {
    host.editing = undefined;
    host.applyRange(EMPTY_RANGE);
  }
  if (getMultiple(host)) handleWriteDates(host, [], 'api');
  host.clear();
  host.emit('cleared', {});
  host.say('cleared');
  if (getSegmented(host)) {
    syncEditor(host);
    host.pendingSegmentFocus = true;
  } else host.input?.focus();
}
