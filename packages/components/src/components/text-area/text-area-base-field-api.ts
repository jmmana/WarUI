import { getTextAreaHost } from './text-area-host.js';
import { syncFormValue, handleFormStateRestoreCallback, handleCheckValidity, handleReportValidity } from './text-area-form-integration.js';
import { handleReset, setValue, handleClear } from './text-area-value-setting.js';
import { focus, handleSelect, setSelectionRange, handleScrollToPosition } from './text-area-selection.js';
import { handleUndo, handleRedo } from './text-area-history.js';
import { openFind, closeFind, handleFind, handleFindNext, handleFindPrevious, handleReplaceNext, handleReplaceAll } from './text-area-find-replace.js';
import type { WarTextAreaFindOptions, WarTextAreaFindResult, WarTextAreaSnippet } from './text-area-editing-helpers.js';
import { handleInsertSnippet } from './text-area-emoji-snippets.js';
import { handleSpeak, handleStopSpeaking } from './text-area-speech-synthesis.js';
import { handleStartDictation, handleStopDictation, toggleDictation } from './text-area-speech-dictation.js';
import { handleCopy } from './text-area-import-export.js';
import { openFullscreen, closeFullscreen, toggleFullscreen } from './text-area-fullscreen.js';
import { TextAreaBaseHandlers } from './text-area-base-handlers.js';

/** Public field methods of the text area: form callbacks, value, selection, history, find, speech, clipboard and fullscreen. */
export abstract class TextAreaBaseFieldApi extends TextAreaBaseHandlers {
  /** Native form reset callback. */
  formResetCallback(): void {
    this.reset();
  }

  /** Native form disabled callback (e.g. `<fieldset disabled>`). */
  formDisabledCallback(disabled: boolean): void {
    const host = getTextAreaHost(this);
    host.isFieldsetDisabled = disabled;
    syncFormValue(getTextAreaHost(this));
  }

  /** Native form state restore callback (autofill & history navigation). */
  formStateRestoreCallback(state: string | File | FormData | null, mode?: 'restore' | 'autocomplete'): void {
    return handleFormStateRestoreCallback(getTextAreaHost(this), state, mode);
  }

  /** Checks validity against all validation rules without showing UI feedback. */
  checkValidity(): boolean {
    return handleCheckValidity(getTextAreaHost(this));
  }

  /** Checks validity, reveals error messages immediately, and focuses if invalid unless canceled. */
  reportValidity(): boolean {
    return handleReportValidity(getTextAreaHost(this));
  }

  /**
   * Restores `value` to `defaultValue`, clears `touched` and `reported`,
   * cancels pending async checks, raises one change event when the value
   * changes, and announces the reset to assistive technology.
   */
  reset(): void {
    return handleReset(getTextAreaHost(this));
  }

  /**
   * Sets the value programmatically. Non-string inputs are ignored safely.
   * Events emitted from this method carry `programmatic: true`.
   */
  setValue(nextValue: string): void {
    return setValue(getTextAreaHost(this), nextValue);
  }

  /** Focuses the inner textarea safely; announces programmatic focus. */
  override focus(options?: FocusOptions): void {
    return focus(getTextAreaHost(this), options);
  }

  /** Selects all text in the textarea. */
  select(): void {
    return handleSelect(getTextAreaHost(this));
  }

  /** Sets the caret or selection range safely, clamping to `[0, value.length]`. */
  setSelectionRange(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void {
    return setSelectionRange(getTextAreaHost(this), start, end, direction);
  }

  /** Scrolls the inner textarea to the given offsets safely. */
  scrollToPosition(top: number, left = 0): void {
    return handleScrollToPosition(getTextAreaHost(this), top, left);
  }

  /** Reverts to the previous edit in the undo history stack. */
  undo(): boolean {
    return handleUndo(getTextAreaHost(this));
  }

  /** Reapplies a previously undone edit from the history stack. */
  redo(): boolean {
    return handleRedo(getTextAreaHost(this));
  }

  /** Opens the find and replace bar and optionally focuses its search input. */
  openFind(focusInput = true): void {
    return openFind(getTextAreaHost(this), focusInput);
  }

  /** Closes the find and replace bar and clears find highlights. */
  closeFind(): void {
    return closeFind(getTextAreaHost(this));
  }

  /** Searches inside the text, highlights matches, and returns match summary. */
  find(query?: string, options?: WarTextAreaFindOptions): WarTextAreaFindResult {
    return handleFind(getTextAreaHost(this), query, options);
  }

  /** Moves to the next search match. */
  findNext(): WarTextAreaFindResult {
    return handleFindNext(getTextAreaHost(this));
  }

  /** Moves to the previous search match. */
  findPrevious(): WarTextAreaFindResult {
    return handleFindPrevious(getTextAreaHost(this));
  }

  /** Replaces the currently active match and advances to the next one. */
  replaceNext(replacement?: string): boolean {
    return handleReplaceNext(getTextAreaHost(this), replacement);
  }

  /** Replaces all matches of `query` with `replacement` and returns replacement count. */
  replaceAll(query?: string, replacement?: string, options?: WarTextAreaFindOptions): number {
    return handleReplaceAll(getTextAreaHost(this), query, replacement, options);
  }

  /** Inserts a snippet by ID or object at the current selection and activates placeholders. */
  insertSnippet(snippetOrId: string | WarTextAreaSnippet): boolean {
    return handleInsertSnippet(getTextAreaHost(this), snippetOrId);
  }

  /** Reads the field text (or provided text) aloud via browser speech synthesis when supported. */
  speak(text?: string): boolean {
    return handleSpeak(getTextAreaHost(this), text);
  }

  /** Stops active speech synthesis playback. @exception default-path */
  stopSpeaking(): void {
    return handleStopSpeaking(getTextAreaHost(this));
  }

  /** Starts browser speech recognition dictation when supported. */
  startDictation(): boolean {
    return handleStartDictation(getTextAreaHost(this));
  }

  /** Stops active speech recognition dictation. @exception default-path */
  stopDictation(): void {
    return handleStopDictation(getTextAreaHost(this));
  }

  /** Toggles dictation between listening and idle. */
  toggleDictation(): boolean {
    return toggleDictation(getTextAreaHost(this));
  }

  /** Clears the current text value when editable and non-empty. */
  clear(): boolean {
    return handleClear(getTextAreaHost(this));
  }

  /** Copies the current text value to the clipboard and shows feedback. */
  copy(): Promise<boolean> {
    return handleCopy(getTextAreaHost(this));
  }

  /** Opens the expanded fullscreen focus editor dialog. */
  openFullscreen(): void {
    return openFullscreen(getTextAreaHost(this));
  }

  /** Closes the expanded fullscreen editor dialog and restores focus. */
  closeFullscreen(): void {
    return closeFullscreen(getTextAreaHost(this));
  }

  /** Toggles fullscreen editor mode and returns the new open state. */
  toggleFullscreen(): boolean {
    return toggleFullscreen(getTextAreaHost(this));
  }
}
