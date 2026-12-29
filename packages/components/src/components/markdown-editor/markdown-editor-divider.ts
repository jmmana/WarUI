/** Moving the split divider by key and pointer, loaded with the views. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { emitViewStateChange } from './markdown-editor-value.js';
import { mdClamp } from './md-commands.js';

/** Min ratio for the markdown editor. */
export function getMinimumRatio(editor: MarkdownEditorHost): number {
  const size =
    editor.layout === 'stacked'
      ? editor.clientHeight
      : getMarkdownEditorInternals(editor).width || editor.clientWidth;
  return size > 0 ? mdClamp(editor.minPaneSize / size, 0.1, 0.45) : 0.1;
}

/** The lowest and highest ratio the divider can take now. */
export function getRatioBounds(editor: MarkdownEditorHost): [number, number] {
  const min = getMinimumRatio(editor);
  if (!editor.resizableSplit) return [min, 1 - min];
  const low = Math.max(min, editor.minSplitRatio ?? 0.2);
  return [low, Math.max(low, Math.min(1 - min, editor.maxSplitRatio ?? 0.8))];
}

/** Set ratio for the markdown editor. */
export function setRatio(
  editor: MarkdownEditorHost,
  value: number,
  commit: boolean,
): void {
  const [min, max] = getRatioBounds(editor);
  const ratio = Math.round(mdClamp(value, min, max) * 1000) / 1000;
  if (editor.splitRatio === undefined)
    getMarkdownEditorInternals(editor).splitInternal = ratio;
  editor.requestUpdate();
  editor.emit('splitratioinput', { ratio });
  if (editor.resizableSplit) editor.emit('split-resize', { ratio, commit });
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
