import { focus, blur, select, setSelectionRange, getSelection, setRangeText, getValue, setValue, clear, formResetCallback, formDisabledCallback, formValue, rawValue, length, remaining, maskComplete } from './text-box-selection.js';
import { getTextBoxHost } from './text-box-host.js';
import { blocked, hasPending } from './text-box-validity.js';
import { inputType } from './text-box-appearance.js';
import { selectable, write, sync, revertUnlessAccepted, edit, flushPending, cancelPending, getInputAdapter, acceptHint, shape, reject, truncate, commit, step } from './text-box-editing.js';
import { type WarTextBoxInputAdapter } from './text-box-assist.js';
import { autofillStart, handleInput, compositionEnd, handleKey, rewrites, handleFocus, handlePaste, focusFromArea, handleBlur } from './text-box-events.js';
import { getWrappedValue, getLineCount, getCaretLine, getVisualRowCount, getSize, setSize, resetSize, measure, scheduleMeasure } from './text-box-sizing.js';
import { type WarTextBoxSize } from './text-box-multiline.js';
import { TextBoxValueBase } from './text-box-base-value.js';

/** Holds the selection, size, counting and input handling members of the text box. */
export class TextBoxApiBase extends TextBoxValueBase {
  override focus(options?: FocusOptions): void { focus(getTextBoxHost(this), options); }

  override blur(): void { blur(getTextBoxHost(this)); }

  select(): void { select(getTextBoxHost(this)); }

  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none',): void { setSelectionRange(getTextBoxHost(this), start, end, direction); }

  getSelection(): { start: number; end: number } { return getSelection(getTextBoxHost(this)); }

  setRangeText(replacement: string, start?: number, end?: number, selectMode: 'select' | 'start' | 'end' | 'preserve' = 'preserve',): void { setRangeText(getTextBoxHost(this), replacement, start, end, selectMode); }

  getValue(): string { return getValue(getTextBoxHost(this)); }

  /** Sets the text; events are emitted only with `emit: true`. */
  setValue(next: string, options: { emit?: boolean } = {}): void { setValue(getTextBoxHost(this), next, options); }

  clear(): void { clear(getTextBoxHost(this)); }

  formResetCallback(): void { formResetCallback(getTextBoxHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getTextBoxHost(this), disabled); }

  protected get blocked(): boolean { return blocked(getTextBoxHost(this)); }

  protected get inputType(): string { return inputType(getTextBoxHost(this)); }

  protected selectable(): boolean { return selectable(getTextBoxHost(this)); }

  protected write(next: string): void { write(getTextBoxHost(this), next); }

  protected sync(): void { sync(getTextBoxHost(this)); }

  protected revertUnlessAccepted(): void { revertUnlessAccepted(getTextBoxHost(this)); }

  protected edit(input: HTMLInputElement): void { edit(getTextBoxHost(this), input); }

  get hasPending(): boolean { return hasPending(getTextBoxHost(this)); }

  flushPending(): void { flushPending(getTextBoxHost(this)); }

  cancelPending(): void { cancelPending(getTextBoxHost(this)); }

  getInputAdapter(): WarTextBoxInputAdapter { return getInputAdapter(getTextBoxHost(this)); }

  /** Accepts the inline completion hint. */
  acceptHint(): void { acceptHint(getTextBoxHost(this)); }

  protected readonly autofillStart = (event: AnimationEvent): void => autofillStart(getTextBoxHost(this), event);

  /** Applies case, filter, trim and mask to what the user typed. */
  protected shape(input: HTMLInputElement): string { return shape(getTextBoxHost(this), input); }

  protected reject(rejected: number): void { reject(getTextBoxHost(this), rejected); }

  protected get formValue(): string { return formValue(getTextBoxHost(this)); }

  /** Text hard wrapped at `wrapColumn`, as it is submitted. */
  getWrappedValue(): string { return getWrappedValue(getTextBoxHost(this)); }

  getLineCount(): number { return getLineCount(getTextBoxHost(this)); }

  getCaretLine(): number { return getCaretLine(getTextBoxHost(this)); }

  getVisualRowCount(): number { return getVisualRowCount(getTextBoxHost(this)); }

  getSize(): WarTextBoxSize { return getSize(getTextBoxHost(this)); }

  /** Sizes the textarea in pixels, e.g. to restore a stored size. */
  setSize(size: Partial<WarTextBoxSize>): void { setSize(getTextBoxHost(this), size); }

  resetSize(): void { resetSize(getTextBoxHost(this)); }

  /** Recomputes the auto grown height now. */
  measure(): void { measure(getTextBoxHost(this)); }

  /** At most one measurement per animation frame. */
  protected scheduleMeasure(): void { scheduleMeasure(getTextBoxHost(this)); }

  /** Text without the mask literals. */
  get rawValue(): string { return rawValue(getTextBoxHost(this)); }

  /** Length as the counter and the limit see it. @exception default-path */
  get length(): number { return length(getTextBoxHost(this)); }

  /** Characters (or words) left, or undefined without a limit. */
  get remaining(): number | undefined { return remaining(getTextBoxHost(this)); }

  /** Cuts the value to `limit` characters, never splitting a grapheme. */
  truncate(limit = getTextBoxHost(this).maxLength ?? Infinity): void { truncate(getTextBoxHost(this), limit); }

  /** Every slot of the mask is filled. */
  get maskComplete(): boolean { return maskComplete(getTextBoxHost(this)); }

  protected commit(): void { commit(getTextBoxHost(this)); }

  protected readonly handleInput = (event: Event): void => handleInput(getTextBoxHost(this), event);

  protected readonly compositionEnd = (event: Event): void => compositionEnd(getTextBoxHost(this), event);

  protected readonly handleKey = (event: KeyboardEvent): void => handleKey(getTextBoxHost(this), event);

  /** The value is rewritten while typing, which drops the native undo stack. @exception default-path */
  protected get rewrites(): boolean { return rewrites(getTextBoxHost(this)); }

  protected step(redo: boolean): void { step(getTextBoxHost(this), redo); }

  protected readonly handleFocus = (): void => handleFocus(getTextBoxHost(this));

  protected readonly handlePaste = (event: ClipboardEvent): void => handlePaste(getTextBoxHost(this), event);

  protected readonly focusFromArea = (event: Event): void => focusFromArea(getTextBoxHost(this), event);

  protected readonly handleBlur = (): void => handleBlur(getTextBoxHost(this));
}
