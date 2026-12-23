import { warn } from './text-box-warnings.js';
import type * as Mask from './features/mask.js';
import type * as Paste from './features/paste.js';
import type * as Suggestions from './features/suggestions.js';
import type * as Timing from './features/timing.js';
import type { WarTextBoxInputAdapter } from './text-box-assist.js';
import type { WarTextBoxValueDetail, WarTextBoxValidity } from './text-box-types.js';
import { graphemes } from './text-box-constants.js';
import type { TextBoxHost } from './text-box-host.js';
import type { WarTextBox } from './war-text-box.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/** Executes selectable for WarTextBox. */
export function selectable(host: TextBoxHost): boolean {
  if (host.inputType !== 'email') return true;
  warn('selection is not supported by type="email".');
  return false;
}

/** Executes write for WarTextBox. */
export function write(host: TextBoxHost, next: string): void {
  host.text = next;
  const input = host.inputElement;
  if (input && !host.composing && input.value !== next) {
    // Keeps the caret where the user was when a host transforms the text.
    const caret = input.selectionStart;
    input.value = next;
    if (caret !== null && host.inputType !== 'email') {
      const position = Math.min(caret, next.length);
      input.setSelectionRange(position, position);
    }
  }
  host.sync();
  host.requestUpdate();
}

/** Updates ARIA state on every trigger. Runs automatically after each host update. */
export function sync(host: TextBoxHost): void {
  if (!host.internals) return;
  setInternalsFormValue(host.internals, host.blocked ? null : host.formValue);
  const validity = host.validity;
  if (validity.valid) setInternalsValidity(host.internals, {});
  else {
    const flags: Partial<WarTextBoxValidity> = { ...validity };
    delete flags.valid;
    setInternalsValidity(
      host.internals,
      flags,
      host.validationMessage || ' ',
      host.inputElement ?? undefined,
    );
  }
}

/** Tells a controlled field to wait for the app; call it before the events that propose `value`. */
export function revertUnlessAccepted(host: TextBoxHost, value: string): () => void {
  if (!host.controlled) return () => undefined;
  host.answer.send(value);
  return () => host.answer.listen();
}

/** Executes edit for WarTextBox. */
export function edit(host: TextBoxHost, input: HTMLInputElement): void {
  const max = host.maxLength;
  if (
    !host.composing &&
    host.maxLengthMode === 'block' &&
    max !== undefined
  ) {
    const parts = graphemes(input.value);
    if (parts.length > max) input.value = parts.slice(0, max).join('');
  }
  const value = host.shape(input);
  const changed = value !== host.text;
  if (changed) host.dirty = true;
  if (changed && !host.composing && host.text !== '\0') {
    host.history.push(host.text);
    if (host.history.length > 100) host.history.shift();
    host.future = [];
  }
  host.text = value;
  host.sync();
  host.requestUpdate();
  host.scheduleMeasure();
  const isProposal = changed && !host.composing;
  const listen = isProposal ? host.revertUnlessAccepted(value) : undefined;
  host.emit<WarTextBoxValueDetail>('input', { value });
  if (!isProposal) return;
  host.emit<WarTextBoxValueDetail>('value-change', { value });
  listen?.();
  host.feature<typeof Timing>('timing')?.push(host as unknown as WarTextBox, value);
  void host.feature<typeof Suggestions>('suggestions')?.suggest(host as unknown as WarTextBox, value);
  if (host.perfMarks) performance.mark('war-text-box:input');
}

/** Executes flushPending for WarTextBox. */
export function flushPending(host: TextBoxHost): void {
  host.feature<typeof Timing>('timing')?.flush(host as unknown as WarTextBox);
}

/** Executes cancelPending for WarTextBox. */
export function cancelPending(host: TextBoxHost): void {
  host.feature<typeof Timing>('timing')?.cancel(host as unknown as WarTextBox);
}

/** Executes getInputAdapter for WarTextBox. */
export function getInputAdapter(host: TextBoxHost): WarTextBoxInputAdapter {
  return {
    anchor: host,
    getValue: () => host.text,
    setValue: (value) => host.setValue(value, { emit: true }),
    focus: () => host.focus(),
    getSelection: () => host.getSelection(),
  };
}

/** Executes acceptHint for WarTextBox. */
export function acceptHint(host: TextBoxHost): void {
  host.feature<typeof Suggestions>('suggestions')?.accept(host as unknown as WarTextBox);
}

/** Executes shape for WarTextBox. */
export function shape(host: TextBoxHost, input: HTMLInputElement): string {
  const typed = input.value;
  let next = typed;
  let caret: number | undefined;
  if (!host.composing) {
    next = host.feature<typeof Paste>('paste')?.clean(host as unknown as WarTextBox, next) ?? next;
    const shaped = host.feature<typeof Mask>('mask')?.shape(
      host as unknown as WarTextBox,
      input,
      next,
      typed,
      host.localize.locale,
    );
    if (shaped?.masked) {
      if (shaped.rejected) host.reject(shaped.rejected);
      next = shaped.next;
      if (next !== typed) {
        input.value = next;
        if (host.inputType !== 'email')
          input.setSelectionRange(shaped.caret!, shaped.caret!);
      }
      return next;
    }
    next = shaped?.next ?? next;
    caret = shaped?.caret;
  }
  if (next !== typed) {
    if (next.length < typed.length && host.trim !== 'input')
      host.reject(typed.length - next.length);
    caret ??= Math.min(input.selectionStart ?? next.length, next.length);
    input.value = next;
    if (host.inputType !== 'email') input.setSelectionRange(caret, caret);
  }
  return next;
}

/** Executes reject for WarTextBox. */
export function reject(host: TextBoxHost, rejected: number): void {
  host.emit('reject', { rejected });
  if (host.rejectFeedback)
    host.announcement = host.localize.message('textBoxRejected');
}

/** Executes truncate for WarTextBox. */
export function truncate(host: TextBoxHost, limit = host.maxLength ?? Infinity): void {
  const parts = graphemes(host.text);
  if (parts.length > limit)
    host.setValue(parts.slice(0, limit).join(''), { emit: true });
}

/** Executes commit for WarTextBox. */
export function commit(host: TextBoxHost): void {
  if (host.composing) return;
  if (host.trim === 'blur' && host.text !== host.text.trim())
    host.setValue(host.text.trim(), { emit: true });
  if (host.text === host.committed) return;
  host.committed = host.text;
  host.emit<WarTextBoxValueDetail>('change', { value: host.text });
}

/** Executes step for WarTextBox. */
export function step(host: TextBoxHost, redo: boolean): void {
  if (host.readonly || host.blocked) return;
  const next = (redo ? host.future : host.history).pop();
  if (next === undefined) return;
  (redo ? host.history : host.future).push(host.text);
  host.setValue(next, { emit: true });
}
