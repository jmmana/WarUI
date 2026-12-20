import { handleHostPointerEnter, handleHostPointerLeave, handleMotionMediaChange, handleColorSchemeMediaChange, handleHostKeyDownCapture, handleHostPointerDownCapture, handleSelectionActivity } from './text-area-host-events.js';
import { getTextAreaHost, type WithoutHost } from './text-area-host.js';
import { handleTooltipPointerEnter, handleTooltipPointerLeave, handleGlobalTooltipOpen } from './text-area-tooltip.js';
import { focusTextarea, applySelectionToElement, getActiveSelectionRange, handleFocus, handleBlur } from './text-area-selection.js';
import { handleExternalFormData, handleExternalFormReset, syncFormValue, handleBuildFormSubmissionValue, syncHostFlags } from './text-area-form-integration.js';
import type { ValidationSnapshot } from './text-area-validation-snapshot.js';
import { computeValidationState } from './text-area-validation-state.js';
import { syncAutoGrow } from './text-area-layout-sizing.js';
import { handleCompositionStart, handleCompositionEnd, handleInput, handleTextareaScroll, handleChange } from './text-area-value-input.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { updateEmojiPreferences, updateRecentEmoji } from './text-area-emoji-snippets.js';
import { updateFindMatches } from './text-area-find-replace.js';
import { handleTextareaKeyDown } from './text-area-keyboard.js';
import { handlePaste } from './text-area-attachments-paste.js';
import { handleDragEnter, handleDragOver, handleDragLeave, handleDrop, handleFileInputChange, handleChatAttachChange } from './text-area-attachments-drop.js';
import { handleResizePointerDown, handleResizePointerMove, handleResizePointerUp, handleResizeKeyDown } from './text-area-resize-handles.js';
import { handleSlotChange } from './text-area-accessibility.js';
import { handleFullscreenDialogKeyDown } from './text-area-fullscreen.js';
import { emitMentionsIfChanged } from './text-area-mentions.js';
import { handleToolbarKeyDown } from './text-area-toolbar-actions.js';
import { TextAreaBaseAccessibility } from './text-area-base-accessibility.js';

/** Bound event handlers and input, drag, resize and slot listeners of the text area.
 *
 * @fires {CustomEvent<{value:string;previousValue:string;programmatic:boolean;source:string}>} war-change - Fired when the field value changes for framework two-way binding. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-clear - Fired when `clear()` clears the text. Detail: `{ previousValue }`.
 * @fires war-text-area-copy - Fired after a copy attempt. Detail: `{ value, success, error }`.
 * @fires war-text-area-fullscreen - Fired when fullscreen editor opens or closes. Detail: `{ open }`.
 * @fires war-text-area-toolbar-action - Fired when a data toolbar item is activated. Detail: `{ id, item, position }`.
 * @fires war-text-area-send - Cancelable event fired when sending in chat mode or via `send()`. Detail: `{ value, attachments, trigger }`.
 * @fires war-text-area-attachments-change - Fired when chat attachments change. Detail: `{ attachments }`.
 * @fires war-text-area-input - Fired on every text edit. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-change - Fired on commit, programmatic `setValue()`, or `reset()`. Detail: `{ value, previousValue, programmatic, source }`.
 * @fires war-text-area-focus - Fired when the textarea receives focus. Detail: `{ value }`.
 * @fires war-text-area-blur - Fired when the textarea loses focus. Detail: `{ value }`.
 * @fires war-text-area-select - Fired when the caret or selection changes. Detail: `{ selectionStart, selectionEnd, selectedText }`.
 * @fires war-text-area-reset - Fired when `reset()` is called. Detail: `{ value, previousValue }`.
 * @fires war-text-area-resize - Fired when resized via the handle. Detail: `{ width, height }`.
 * @fires war-text-area-validate - Fired when validation status changes. Detail: `{ valid, errors, warnings, dirty, touched, pristine, validating }`.
 * @fires war-text-area-history - Fired when undo or redo executes. Detail: `{ action, value, canUndo, canRedo }`.
 * @fires war-text-area-mention-query - Fired when a mention trigger query updates. Detail: `{ trigger, query }`.
 * @fires war-text-area-mention-select - Fired when a mention suggestion is inserted. Detail: `{ trigger, item, insertedText, start, end, data }`.
 * @fires war-text-area-emoji-select - Fired when an emoji or symbol is inserted. Detail: `{ emoji, name, shortcode }`.
 * @fires war-text-area-snippet-insert - Fired when a snippet template is inserted. Detail: `{ snippet, placeholderCount }`.
 * @fires war-text-area-find - Fired when find matches update. Detail: `{ query, count, currentIndex }`.
 * @fires war-text-area-replace - Fired when find-and-replace modifies text. Detail: `{ query, replacement, count }`.
 * @fires war-text-area-paste - Fired when `pasteRules` processes pasted text. Detail: `{ rawLength, cleanedLength, changed, truncated }`.
 * @fires war-text-area-drop - Fired when text or a file is dropped or picked. Detail: `{ kind, text, fileName, size }`.
 * @fires war-text-area-dictation - Fired when dictation state or transcript updates. Detail: `{ state, transcript, error }`.
 * @fires war-text-area-speak - Fired when read-aloud state changes. Detail: `{ state }`.
 * @fires war-text-area-invalid - Cancelable event fired when validation fails in `checkValidity()` or `reportValidity()`. Detail: `{ valid, errors, warnings, valueMissing, tooShort, tooLong, patternMismatch, customError, source }`.
 * @fires war-text-area-draft-save - Fired after saving a draft. Detail: `{ key, value, savedAt, success, error }`.
 * @fires war-text-area-draft-restore - Fired when a draft is restored. Detail: `{ key, value, savedAt, conflict }`.
 * @fires war-text-area-draft-clear - Fired when a stored draft is cleared. Detail: `{ key }`.
 * @fires war-text-area-save-retry - Fired when the user clicks retry on a save error. Detail: `{ value }`.
 * @fires war-text-area-attachment-error - Fired when an attachment violates limits or fails upload. Detail: `{ reason, fileName, size, limit, message }`.
 * @fires war-text-area-image-paste - Fired when a clipboard image is pasted. Detail: `{ attachment, mode, inlineMarker }`.
 * @fires war-text-area-annotations-change - Fired when annotations list changes. Detail: `{ annotations }`.
 * @fires war-text-area-annotation-select - Fired when an annotation thread is opened. Detail: `{ annotation }`.
 * @fires war-text-area-annotation-reply - Fired when a reply is added to an annotation. Detail: `{ annotationId, reply, annotations }`.
 * @fires war-text-area-version-save - Fired when a revision snapshot is saved. Detail: `{ version, versions }`.
 * @fires war-text-area-version-restore - Fired when a revision is restored. Detail: `{ version, previousValue }`.
 * @fires war-text-area-remote-change - Fired when a remote collaboration edit is applied. Detail: `{ change, value, previousValue, selectionStart, selectionEnd }`.
 * @fires war-text-area-mentions-change - Fired when resolved mentions list changes. Detail: `{ mentions, ids }`.
 * @fires war-text-area-transform - Fired when a transform/translate hook completes or applies. Detail: `{ action, originalText, transformedText, applied, error }`.
 * @fires war-text-area-import - Fired when a local text file is imported. Detail: `{ fileName, size, encoding, lineEnding, warning }`.
 * @fires war-text-area-export - Fired when text is exported to a local file. Detail: `{ fileName, encoding, lineEnding, size }`.
 * @fires war-text-area-recent-select - Fired when a recent field value is selected. Detail: `{ value }`.
 * @fires war-text-area-recent-clear - Fired when per-field recent values are cleared. Detail: `{ key }`.
 * @fires war-text-area-preview-change - Fired when switching between Write and Preview tabs. Detail: `{ mode }`.
 * @fires war-text-area-sms-change - Fired when SMS segment count or encoding updates. Detail: `{ analysis }`.
 * @fires war-text-area-send-blocked - Fired when email send guard blocks an empty message. Detail: `{ reason, message }`.
 * @fires war-text-area-review-change - Fired when combined review rating, tags, or text changes. Detail: `{ rating, tags, text, complete }`.
 * @fires war-text-area-note-change - Fired when derived note title or summary updates. Detail: `{ title, summary, body }`.
 * @fires war-text-area-language-change - Fired when active translation language tab changes. Detail: `{ language, previousLanguage }`.
 * @fires war-text-area-translations-change - Fired when multi-language translations map updates. Detail: `{ activeLanguage, translations, completedCount, totalCount }`.
 * @fires war-text-area-inline-save - Fired when inline edit saves. Detail: `{ value, previousValue }`.
 * @fires war-text-area-inline-cancel - Fired when inline edit cancels. Detail: `{ value }`.
 * @fires war-text-area-keydown - Fired on keydown with matched keymap action metadata.
 * @fires war-text-area-announce - Fired when grouped announcements flush to the live region.
 * @fires war-text-area-change-summary - Fired when `describeChanges()` produces a change summary.
 * @fires war-text-area-localechange - Fired when the active resolved locale or direction changes at run time. Detail: `{ locale, previous, direction }`.
 * @fires war-text-area-perf - Fired when a render exceeds `renderBudget`. Detail: `{ metrics, overBudget }`.
 * @fires war-text-area-incremental-update - Fired when an incremental update is applied or queued. Detail: `{ value, previousValue, changedStart, changedEnd, reusedElements, animated, paused }`.
 * @fires war-text-area-feature-load - Fired when a lazy feature starts loading, completes, or falls back. Detail: `{ feature, status, error }`.
 * @fires war-text-area-error - Fired when an error boundary captures a failure in a host callback, formatter, or adapter. Detail: `{ source, message, recoverable, retryCount, lastGoodValue }`.
 * @fires war-text-area-retry - Fired when `retry()` attempts recovery from a boundary error. Detail: `{ source, retryCount, recovered }`.
 * @fires war-text-area-container-resize - Fired when container size or responsive tier changes. Detail: `{ width, height, tier, hidden }`.
 */
export abstract class TextAreaBaseHandlers extends TextAreaBaseAccessibility {
  private handleHostPointerEnter = (): void =>
    handleHostPointerEnter(getTextAreaHost(this));

  private handleHostPointerLeave = (): void =>
    handleHostPointerLeave(getTextAreaHost(this));

  private handleTooltipPointerEnter = (): void =>
    handleTooltipPointerEnter(getTextAreaHost(this));

  private handleTooltipPointerLeave = (): void =>
    handleTooltipPointerLeave(getTextAreaHost(this));

  private handleGlobalTooltipOpen = (event: Event): void =>
    handleGlobalTooltipOpen(getTextAreaHost(this), event);

  private handleMotionMediaChange = (event: MediaQueryListEvent): void =>
    handleMotionMediaChange(getTextAreaHost(this), event);

  private handleColorSchemeMediaChange = (event: MediaQueryListEvent): void =>
    handleColorSchemeMediaChange(getTextAreaHost(this), event);

  private handleHostKeyDownCapture = (): void =>
    handleHostKeyDownCapture(getTextAreaHost(this));

  private handleHostPointerDownCapture = (): void =>
    handleHostPointerDownCapture(getTextAreaHost(this));

  private focusTextarea(options: FocusOptions | undefined, announce: boolean): void {
    return focusTextarea(getTextAreaHost(this), options, announce);
  }

  private applySelectionToElement(start: number, end: number, direction?: 'forward' | 'backward' | 'none'): void {
    return applySelectionToElement(getTextAreaHost(this), start, end, direction);
  }

  private handleExternalFormData = (event: FormDataEvent): void =>
    handleExternalFormData(getTextAreaHost(this), event);

  private handleExternalFormReset = (): void =>
    handleExternalFormReset(getTextAreaHost(this));

  private syncFormValue(): void {
    return syncFormValue(getTextAreaHost(this));
  }

  /** Returns the current payload submitted to a parent or associated form. */
  getFormValue(): string | File | FormData | null {
    return handleBuildFormSubmissionValue(getTextAreaHost(this));
  }

  private syncHostFlags(snapshot?: ValidationSnapshot): void {
    return syncHostFlags(getTextAreaHost(this), snapshot);
  }

  private computeValidationState(): ValidationSnapshot {
    return computeValidationState(getTextAreaHost(this));
  }

  private syncAutoGrow(): void {
    return syncAutoGrow(getTextAreaHost(this));
  }

  private handleCompositionStart = (): void =>
    handleCompositionStart(getTextAreaHost(this));

  private handleCompositionEnd = (event: CompositionEvent): void =>
    handleCompositionEnd(getTextAreaHost(this), event);

  private handleInput = (event: Event): void =>
    handleInput(getTextAreaHost(this), event);

  private handleTextareaScroll = (): void =>
    handleTextareaScroll(getTextAreaHost(this));

  private getActiveSelectionRange(): { start: number; end: number } {
    return getActiveSelectionRange(getTextAreaHost(this));
  }

  private get commitEditedValue(): WithoutHost<typeof applyEditedValue> {
    return (...args) => applyEditedValue(getTextAreaHost(this), ...args);
  }

  private get saveEmojiPreferences(): WithoutHost<typeof updateEmojiPreferences> {
    return (...args) => updateEmojiPreferences(getTextAreaHost(this), ...args);
  }

  private get recordRecentEmoji(): WithoutHost<typeof updateRecentEmoji> {
    return (...args) => updateRecentEmoji(getTextAreaHost(this), ...args);
  }

  private get refreshFindMatches(): WithoutHost<typeof updateFindMatches> {
    return (...args) => updateFindMatches(getTextAreaHost(this), ...args);
  }

  private handleTextareaKeyDown = (event: KeyboardEvent): void =>
    handleTextareaKeyDown(getTextAreaHost(this), event);

  private handlePaste = (event: ClipboardEvent): void =>
    handlePaste(getTextAreaHost(this), event);

  private handleDragEnter = (event: DragEvent): void =>
    handleDragEnter(getTextAreaHost(this), event);

  private handleDragOver = (event: DragEvent): void =>
    handleDragOver(getTextAreaHost(this), event);

  private handleDragLeave = (event: DragEvent): void =>
    handleDragLeave(getTextAreaHost(this), event);

  private handleDrop = (event: DragEvent): void =>
    handleDrop(getTextAreaHost(this), event);

  private handleFileInputChange = (event: Event): void =>
    handleFileInputChange(getTextAreaHost(this), event);

  private handleChange = (): void =>
    handleChange(getTextAreaHost(this));

  private handleFocus = (event?: FocusEvent): void =>
    handleFocus(getTextAreaHost(this), event);

  private handleBlur = (event: FocusEvent): void =>
    handleBlur(getTextAreaHost(this), event);

  private handleSelectionActivity = (): void =>
    handleSelectionActivity(getTextAreaHost(this));

  private handleResizePointerDown = (event: PointerEvent): void =>
    handleResizePointerDown(getTextAreaHost(this), event);

  private handleResizePointerMove = (event: PointerEvent): void =>
    handleResizePointerMove(getTextAreaHost(this), event);

  private handleResizePointerUp = (event: PointerEvent): void =>
    handleResizePointerUp(getTextAreaHost(this), event);

  private handleResizeKeyDown = (event: KeyboardEvent): void =>
    handleResizeKeyDown(getTextAreaHost(this), event);

  private handleSlotChange = (slotName:
      | 'prefix'
      | 'suffix'
      | 'actions'
      | 'header'
      | 'footer'
      | 'label'
      | 'tooltip'
      | 'empty', event: Event): void =>
    handleSlotChange(getTextAreaHost(this), slotName, event);

  private handleFullscreenDialogKeyDown = (event: KeyboardEvent): void =>
    handleFullscreenDialogKeyDown(getTextAreaHost(this), event);

  private handleChatAttachChange = (event: Event): void =>
    handleChatAttachChange(getTextAreaHost(this), event);

  private emitMentionsIfChanged(): void {
    return emitMentionsIfChanged(getTextAreaHost(this));
  }

  private handleToolbarKeyDown = (event: KeyboardEvent): void =>
    handleToolbarKeyDown(getTextAreaHost(this), event);
}
