import { RichTextEditorBaseLifecycle } from './rte-base-lifecycle.js';
import { html } from 'lit';
import { isMarkActive } from './rte-commands.js';
import type { WarRichTextEditorBookmark, WarRichTextEditorMarkStates, WarRichTextEditorMarkState, WarRichTextEditorMark, WarRichTextEditorNode, WarRichTextEditorNormalizationReport, WarRichTextEditorOrigin, WarRichTextEditorRange, WarRichTextEditorSelection, WarRichTextEditorTrackedPosition, WarRichTextEditorTransaction } from './rte-public.js';
import { getRichTextEditorHost } from './rte-editor-host.js';
import { canExecute, canRedo, canUndo, closeHistoryGroup, createTransaction, dispatch, execute, getBookmark, getHistoryDepthUsed, handleEditorInsertContent, handleEditorInsertText, handleEditorUpdateAttributes, redo, restoreBookmark, runCommand, trackPosition, undo } from './rte-editor-commands.js';
import { destroy, getIsDestroyed, getValue, loadValue, normalize, remount, reset, setValue } from './rte-editor-document.js';
import { getActiveMarkList, getMarkState, getStoredMarks, getStoredMarksProp, handleEditorIsMarkActive, handleEditorToggleMark, setMark, setStoredMarks, unsetMark } from './rte-editor-marks.js';
import { focusAt, getSelection, getSelectionRange, handleEditorBlur, handleEditorFocus, handleEditorSelectAll, handleEditorSelectNode, moveCaret, paste, scrollToSelection, setSelection } from './rte-editor-selection.js';
import { decreaseFontSize, handleEditorClearFormatting, increaseFontSize } from './rte-editor-values.js';

/** API pública de documento, comandos, historial, marcas, selección, foco y pegado de `WarRichTextEditor`. */
export class RichTextEditorBaseApi extends RichTextEditorBaseLifecycle {
  increaseFontSize(): boolean { return increaseFontSize(getRichTextEditorHost(this)); }

  decreaseFontSize(): boolean { return decreaseFontSize(getRichTextEditorHost(this)); }

  clearFormatting(range?: WarRichTextEditorRange): boolean { return handleEditorClearFormatting(getRichTextEditorHost(this), range); }

  getValue(): WarRichTextEditorNode { return getValue(getRichTextEditorHost(this)); }

  setValue( value: WarRichTextEditorNode | string | readonly WarRichTextEditorNode[], origin: WarRichTextEditorOrigin = 'api', ): boolean { return setValue(getRichTextEditorHost(this), value, origin); }

  normalize(value?: WarRichTextEditorNode): { value: WarRichTextEditorNode; report: WarRichTextEditorNormalizationReport; } { return normalize(getRichTextEditorHost(this), value); }

  loadValue(value: unknown): { ok: boolean; report: WarRichTextEditorNormalizationReport; error?: string; } { return loadValue(getRichTextEditorHost(this), value); }

  remount(value?: WarRichTextEditorNode | string): void { return remount(getRichTextEditorHost(this), value); }

  reset(): void { return reset(getRichTextEditorHost(this)); }

  destroy(): void { return destroy(getRichTextEditorHost(this)); }

  get isDestroyed(): boolean { return getIsDestroyed(getRichTextEditorHost(this)); }

  execute(command: string, ...args: unknown[]): boolean { return execute(getRichTextEditorHost(this), command, ...args); }

  runCommand(command: string, ...args: unknown[]): boolean { return runCommand(getRichTextEditorHost(this), command, ...args); }

  canExecute(command: string, ...args: unknown[]): boolean { return canExecute(getRichTextEditorHost(this), command, ...args); }

  undo(): boolean { return undo(getRichTextEditorHost(this)); }

  redo(): boolean { return redo(getRichTextEditorHost(this)); }

  canUndo(): boolean { return canUndo(getRichTextEditorHost(this)); }

  canRedo(): boolean { return canRedo(getRichTextEditorHost(this)); }

  closeHistoryGroup(): void { return closeHistoryGroup(getRichTextEditorHost(this)); }

  get historyDepthUsed(): number { return getHistoryDepthUsed(getRichTextEditorHost(this)); }

  insertText(text: string): boolean { return handleEditorInsertText(getRichTextEditorHost(this), text); }

  insertContent( content: WarRichTextEditorNode | WarRichTextEditorNode[], ): boolean { return handleEditorInsertContent(getRichTextEditorHost(this), content); }

  updateAttributes(pos: number, attrs: Record<string, unknown>): boolean { return handleEditorUpdateAttributes(getRichTextEditorHost(this), pos, attrs); }

  toggleMark(name: string, attrs?: Record<string, unknown>): boolean { return handleEditorToggleMark(getRichTextEditorHost(this), name, attrs); }

  setMark( name: string, attrs?: Record<string, unknown>, range?: WarRichTextEditorRange, ): boolean { return setMark(getRichTextEditorHost(this), name, attrs, range); }

  unsetMark(name: string, range?: WarRichTextEditorRange): boolean { return unsetMark(getRichTextEditorHost(this), name, range); }

  getMarkState(): WarRichTextEditorMarkStates { return getMarkState(getRichTextEditorHost(this)); }

  isMarkActive(name: string): WarRichTextEditorMarkState { return handleEditorIsMarkActive(getRichTextEditorHost(this), name); }

  getStoredMarks(): WarRichTextEditorMark[] | null { return getStoredMarks(getRichTextEditorHost(this)); }

  setStoredMarks(marks: WarRichTextEditorMark[] | null): boolean { return setStoredMarks(getRichTextEditorHost(this), marks); }

  get storedMarks(): WarRichTextEditorMark[] | null { return getStoredMarksProp(getRichTextEditorHost(this)); }

  get activeMarkList(): WarRichTextEditorMark[] { return getActiveMarkList(getRichTextEditorHost(this)); }

  getSelection(): WarRichTextEditorSelection { return getSelection(getRichTextEditorHost(this)); }

  get selectionRange(): WarRichTextEditorRange { return getSelectionRange(getRichTextEditorHost(this)); }

  setSelection( anchor: number | WarRichTextEditorSelection, head?: number, ): void { return setSelection(getRichTextEditorHost(this), anchor, head); }

  selectNode(pos: number): boolean { return handleEditorSelectNode(getRichTextEditorHost(this), pos); }

  selectAll(): void { return handleEditorSelectAll(getRichTextEditorHost(this)); }

  focusAt( position?: number | 'start' | 'end' | WarRichTextEditorSelection, ): void { return focusAt(getRichTextEditorHost(this), position); }

  override focus(options?: FocusOptions): void { return handleEditorFocus(getRichTextEditorHost(this), options); }

  override blur(): void { return handleEditorBlur(getRichTextEditorHost(this)); }

  scrollToSelection(): void { return scrollToSelection(getRichTextEditorHost(this)); }

  moveCaret(dir: -1 | 1): boolean { return moveCaret(getRichTextEditorHost(this), dir); }

  paste( payload: { html?: string; text?: string }, origin: WarRichTextEditorOrigin = 'paste', ): boolean { return paste(getRichTextEditorHost(this), payload, origin); }

  getBookmark(): WarRichTextEditorBookmark { return getBookmark(getRichTextEditorHost(this)); }

  restoreBookmark(bookmark: WarRichTextEditorBookmark): void { return restoreBookmark(getRichTextEditorHost(this), bookmark); }

  trackPosition( pos: number, assoc: number = 1, ): WarRichTextEditorTrackedPosition { return trackPosition(getRichTextEditorHost(this), pos, assoc); }

  createTransaction(): WarRichTextEditorTransaction { return createTransaction(getRichTextEditorHost(this)); }

  dispatch( tr: WarRichTextEditorTransaction, origin: WarRichTextEditorOrigin = 'api', ): boolean { return dispatch(getRichTextEditorHost(this), tr, origin); }
}
