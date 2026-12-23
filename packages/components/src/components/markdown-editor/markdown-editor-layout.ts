import { loadViews } from './markdown-editor-view-loading.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorLayout,
  WarMarkdownEditorMode,
  WarMarkdownEditorScrollState,
} from './markdown-editor-types.js';
import {
  applyAnchor,
  getScrollAnchor,
  getViewCapture,
} from './markdown-editor-scroll.js';
import { applyCompositionCommit } from './markdown-editor-source.js';
import { syncSelectionFrom } from './markdown-editor-selection.js';
import { emitViewStateChange } from './markdown-editor-value.js';
import { getAllowedModes } from './markdown-editor-dialect.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { mdClamp } from './md-commands.js';

/** Moves focus to one pane. */
export function focusPane(
  editor: MarkdownEditorHost,
  pane: 'source' | 'preview' | 'rich',
): void {
  const el =
    pane === 'source'
      ? editor.sourceElement
      : pane === 'rich'
        ? editor.richElement
        : editor.previewElement;
  el?.focus();
}

/** Request mode for the markdown editor. */
export function applyModeRequest(
  editor: MarkdownEditorHost,
  next: WarMarkdownEditorMode,
  source: string,
): boolean {
  const internals = getMarkdownEditorInternals(editor);
  const previous = editor.currentMode;
  if (!getAllowedModes(editor).includes(next)) return false;
  if (next === previous) return true;
  const proceed = editor.emit(
    'beforemodechange',
    { mode: next, previous, source },
    { cancelable: true },
  );
  if (!proceed) return false;
  applyCompositionCommit(editor);
  getViewCapture(editor);
  if (editor.mode === undefined) {
    internals.modeInternal = next;
    if (next !== 'source') loadViews(editor);
    internals.restore = true;
    editor.requestUpdate();
  }
  editor.emit('modechange', { mode: next, previous, source });
  emitViewStateChange(editor);
  return true;
}

/** Line height for the markdown editor. */
export function getLineHeight(editor: MarkdownEditorHost): number {
  const ta = editor.sourceElement;
  const v = ta ? parseFloat(getComputedStyle(ta).lineHeight) : NaN;
  return Number.isFinite(v) && v > 0 ? v : 21;
}

/** Pane for the markdown editor. */
export function getPaneElement(
  editor: MarkdownEditorHost,
  mode: WarMarkdownEditorMode = editor.currentMode,
): HTMLElement | null {
  if (mode === 'source' || mode === 'split') return editor.sourceElement;
  if (mode === 'wysiwyg') return editor.richElement?.parentElement ?? null;
  return editor.previewElement?.parentElement ?? null;
}

/** Get scroll state for the markdown editor. */
export function getScrollState(
  editor: MarkdownEditorHost,
): WarMarkdownEditorScrollState {
  const a = getScrollAnchor(editor) ??
    getMarkdownEditorInternals(editor).scroll ?? { line: 0, offset: 0 };
  return {
    mode: editor.currentMode,
    line: a.line,
    offset: a.offset,
    top: getPaneElement(editor)?.scrollTop ?? 0,
  };
}

/** Set scroll state for the markdown editor. */
export function setScrollState(
  editor: MarkdownEditorHost,
  state: { line: number; offset?: number },
): void {
  const anchor = {
    line: mdClamp(
      Math.floor(Number(state?.line) || 0),
      0,
      Math.max(0, editor.text.split('\n').length - 1),
    ),
    offset: mdClamp(Number(state?.offset) || 0, 0, 0.999),
  };
  getMarkdownEditorInternals(editor).scroll = anchor;
  applyAnchor(editor, anchor);
}

/** Update layout for the markdown editor. */
export function updateLayout(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  const prev = editor.layout;
  let next: WarMarkdownEditorLayout = 'side';
  const narrow =
    internals.width > 0 && internals.width < editor.narrowBreakpoint;
  if (editor.splitOrientation === 'vertical') next = 'stacked';
  else if (editor.splitOrientation === 'horizontal') next = 'side';
  else if (narrow) next = editor.narrowFallback === 'tabs' ? 'tabs' : 'stacked';
  if (next !== prev) {
    if (editor.currentMode === 'split') getViewCapture(editor);
    editor.layout = next;
    internals.restore = true;
    editor.emit('layoutchange', { layout: next, previous: prev });
  }
}

/** Min ratio for the markdown editor. */
export function getMinimumRatio(editor: MarkdownEditorHost): number {
  const size =
    editor.layout === 'stacked'
      ? editor.clientHeight
      : getMarkdownEditorInternals(editor).width || editor.clientWidth;
  return size > 0 ? mdClamp(editor.minPaneSize / size, 0.02, 0.45) : 0.1;
}

/** Set ratio for the markdown editor. */
export function setRatio(
  editor: MarkdownEditorHost,
  value: number,
  commit: boolean,
): void {
  const min = getMinimumRatio(editor);
  const ratio = Math.round(mdClamp(value, min, 1 - min) * 1000) / 1000;
  if (editor.splitRatio === undefined)
    getMarkdownEditorInternals(editor).splitInternal = ratio;
  editor.requestUpdate();
  editor.emit('splitratioinput', { ratio });
  if (commit) {
    editor.emit('splitratiochange', { ratio });
    emitViewStateChange(editor);
  }
}

/** Handle divider key for the markdown editor. */
export function handleDividerKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  if (editor.disabled || !editor.resizable) return;
  const step = event.shiftKey ? 0.1 : 0.02;
  const stacked = editor.layout === 'stacked';
  const rtl = editor.direction === 'rtl' && !stacked;
  let ratio = editor.currentSplitRatio;
  const less = stacked ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const more = stacked ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  if (event.key === less) ratio -= step;
  else if (event.key === more) ratio += step;
  else if (event.key === 'Home') ratio = 0;
  else if (event.key === 'End') ratio = 1;
  else return;
  event.preventDefault();
  event.stopPropagation();
  setRatio(editor, ratio, true);
}

/** Handle divider down for the markdown editor. */
export function handleDividerDown(
  editor: MarkdownEditorHost,
  event: PointerEvent,
): void {
  if (editor.disabled || !editor.resizable) return;
  getMarkdownEditorInternals(editor).dragging = true;
  (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
}

/** Handle divider move for the markdown editor. */
export function handleDividerMove(
  editor: MarkdownEditorHost,
  event: PointerEvent,
): void {
  if (!getMarkdownEditorInternals(editor).dragging) return;
  const panes = editor.renderRoot.querySelector<HTMLElement>('.panes');
  if (!panes) return;
  const rect = panes.getBoundingClientRect();
  const stacked = editor.layout === 'stacked';
  const size = stacked ? rect.height : rect.width;
  if (size <= 0) return;
  let pos = stacked ? event.clientY - rect.top : event.clientX - rect.left;
  if (editor.direction === 'rtl' && !stacked) pos = size - pos;
  setRatio(editor, pos / size, false);
}

/** Handle divider up for the markdown editor. */
export function handleDividerUp(editor: MarkdownEditorHost): void {
  const internals = getMarkdownEditorInternals(editor);
  if (!internals.dragging) return;
  internals.dragging = false;
  setRatio(editor, editor.currentSplitRatio, true);
}

/** Handle focus in for the markdown editor. */
export function handleFocusIn(
  editor: MarkdownEditorHost,
  event: FocusEvent,
): void {
  const internals = getMarkdownEditorInternals(editor);
  if (internals.focused) return;
  void event;
  internals.focused = true;
  editor.emit('focus', {});
}

/** Handle focus out for the markdown editor. */
export function handleFocusOut(
  editor: MarkdownEditorHost,
  event: FocusEvent,
): void {
  const internals = getMarkdownEditorInternals(editor);
  const next = event.relatedTarget as Node | null;
  if (next && (editor.contains(next) || editor.renderRoot.contains(next)))
    return;
  if (!internals.focused) return;
  internals.focused = false;
  internals.escapeArmed = false;
  const ta = editor.sourceElement;
  if (ta) syncSelectionFrom(editor, ta);
  editor.emit('blur', {});
}
