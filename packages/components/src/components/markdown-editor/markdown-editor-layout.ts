import { loadViews } from './markdown-editor-view-loading.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorLayout,
  WarMarkdownEditorMode,
  WarMarkdownEditorViewMode,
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
import {
  getCoreMode,
  getViewLayout,
  isTabbedMode,
} from './markdown-editor-view-mode.js';
import {
  isCoarsePointer,
  loadTypingFeature,
} from './markdown-editor-touch-load.js';

// The divider's code comes with the views that draw it.
export {
  getMinimumRatio,
  setRatio,
  handleDividerKey,
  handleDividerDown,
  handleDividerMove,
  handleDividerUp,
} from './markdown-editor-divider.js';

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
  next: WarMarkdownEditorViewMode,
  source: string,
): boolean {
  const internals = getMarkdownEditorInternals(editor);
  const previous = editor.currentMode;
  const core = getCoreMode(next);
  if (!getAllowedModes(editor).includes(core)) return false;
  const isSameView = isTabbedMode(editor) === (next === 'tabbed');
  if (core === previous && isSameView) return true;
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
    if (core !== 'source') loadViews(editor);
    internals.restore = true;
    updateLayout(editor);
    editor.requestUpdate();
  }
  const reason = source === 'api' ? 'api' : 'user';
  editor.emit('modechange', { mode: next, previous, source, reason });
  editor.emit('mode-change', { mode: next });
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
export function updateLayout(
  editor: MarkdownEditorHost,
  reason: 'api' | 'responsive' = 'api',
): void {
  const internals = getMarkdownEditorInternals(editor);
  const prev = editor.layout;
  let next: WarMarkdownEditorLayout = 'side';
  const narrow =
    internals.width > 0 && internals.width < editor.narrowBreakpoint;
  const asked = getViewLayout(editor, internals.width);
  if (asked) next = asked;
  else if (editor.splitOrientation === 'vertical') next = 'stacked';
  else if (editor.splitOrientation === 'horizontal') next = 'side';
  else if (narrow) next = editor.narrowFallback === 'tabs' ? 'tabs' : 'stacked';
  // A tablet held upright stacks the panes, so both stay wide enough to read.
  else if (internals.portrait && isCoarsePointer()) next = 'stacked';
  if (next !== prev) {
    if (editor.currentMode === 'split') getViewCapture(editor);
    editor.layout = next;
    internals.restore = true;
    editor.emit('layoutchange', { layout: next, previous: prev, reason });
  }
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
  loadTypingFeature(editor);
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
