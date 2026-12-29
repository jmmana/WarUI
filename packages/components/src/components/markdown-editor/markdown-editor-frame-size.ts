/** Fixed and growing height, the bottom grip and the reading width. */
import { html, nothing } from 'lit';
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import {
  getCaretLine,
  getFramePart,
  getFrameState,
} from './markdown-editor-frame-state.js';
import { getMessage } from './markdown-editor-messages.js';
import { mdClamp } from './md-commands.js';

/** The height the whole text needs, with the bars around the panes. */
function measureContentHeight(
  editor: MarkdownEditorHost,
  base: HTMLElement,
): number {
  const panes = getFramePart(editor, '.panes');
  const source = editor.sourceElement;
  const preview = editor.previewElement;
  let sourceHeight = 0;
  if (source) {
    const stack = source.parentElement!;
    const top = source.scrollTop;
    stack.style.minBlockSize = '0';
    source.style.blockSize = '0';
    sourceHeight = source.scrollHeight;
    source.style.blockSize = '';
    stack.style.minBlockSize = '';
    source.scrollTop = top;
  }
  const previewHeight = preview?.scrollHeight ?? 0;
  const content =
    editor.layout === 'stacked'
      ? sourceHeight + previewHeight
      : Math.max(sourceHeight, previewHeight);
  return content + base.offsetHeight - (panes?.offsetHeight ?? 0);
}

/** Scrolls the source so that the caret line stays in view. */
function applyCaretVisible(editor: MarkdownEditorHost): void {
  const source = editor.sourceElement;
  if (!source || editor.renderRoot !== source.getRootNode()) return;
  const [line, height] = getCaretLine(source);
  const bottom = (line + 1) * height;
  if (bottom > source.scrollTop + source.clientHeight && source.clientHeight)
    source.scrollTop = bottom - source.clientHeight + height / 2;
}

/** Writes the height rules on the base; fullscreen takes them all off. */
export function applyHeight(editor: MarkdownEditorHost): void {
  const base = getFramePart(editor, '.base');
  if (!base) return;
  const { style } = base;
  if (editor.fullscreen) {
    style.blockSize = style.minBlockSize = style.maxBlockSize = '';
    return;
  }
  const { autoResize, maxHeight } = editor;
  style.minBlockSize = editor.minHeight ?? (autoResize ? '180px' : '');
  style.maxBlockSize = maxHeight && maxHeight !== 'none' ? maxHeight : '';
  const { userHeight } = getFrameState(editor);
  if (userHeight !== undefined) style.blockSize = `${userHeight}px`;
  else if (autoResize) {
    const next = `${measureContentHeight(editor, base)}px`;
    if (style.blockSize === next) return;
    style.blockSize = next;
    applyCaretVisible(editor);
  } else style.blockSize = editor.height ?? '';
}

/** The lowest and highest height in pixels. */
function getHeightBounds(editor: MarkdownEditorHost): [number, number] {
  const base = getFramePart(editor, '.base');
  const css = base ? getComputedStyle(base) : undefined;
  const min = parseFloat(css?.minHeight ?? '') || 96;
  const max = parseFloat(css?.maxHeight ?? '') || 100_000;
  return [min, Math.max(min, max)];
}

/** Takes a height chosen with the grip. */
function setUserHeight(editor: MarkdownEditorHost, height: number): void {
  const [min, max] = getHeightBounds(editor);
  const next = Math.round(mdClamp(height, min, max));
  getFrameState(editor).userHeight = next;
  applyHeight(editor);
  editor.requestUpdate();
  editor.emit('height-resize', { height: next });
}

const getHeight = (editor: MarkdownEditorHost): number =>
  getFrameState(editor).userHeight ??
  getFramePart(editor, '.base')?.offsetHeight ??
  0;

function handleGripKey(editor: MarkdownEditorHost, event: KeyboardEvent): void {
  if (editor.disabled) return;
  const step = event.shiftKey ? 64 : 16;
  if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
  event.preventDefault();
  setUserHeight(
    editor,
    getHeight(editor) + (event.key === 'ArrowUp' ? -step : step),
  );
}

/** The grip under the editor. */
export function renderGrip(editor: MarkdownEditorHost) {
  if (!editor.resizableHeight || editor.fullscreen) return nothing;
  const state = getFrameState(editor);
  const [min, max] = getHeightBounds(editor);
  const stop = () => {
    state.drag = undefined;
  };
  return html`<div
    class="grip"
    part="height-grip"
    role="separator"
    tabindex=${editor.disabled ? '-1' : '0'}
    aria-orientation="horizontal"
    aria-label=${getMessage(editor, 'heightGrip', 'Resize editor height')}
    aria-valuenow=${Math.round(getHeight(editor))}
    aria-valuemin=${Math.round(min)}
    aria-valuemax=${Math.round(max)}
    @keydown=${(event: KeyboardEvent) => handleGripKey(editor, event)}
    @pointerdown=${(event: PointerEvent) => {
      if (editor.disabled) return;
      state.drag = { y: event.clientY, height: getHeight(editor) };
      (event.target as HTMLElement).setPointerCapture?.(event.pointerId);
    }}
    @pointermove=${(event: PointerEvent) => {
      if (state.drag)
        setUserHeight(editor, state.drag.height + event.clientY - state.drag.y);
    }}
    @pointerup=${stop}
    @pointercancel=${stop}
    @lostpointercapture=${stop}
  ></div>`;
}

/** Centres the text to `maxContentWidth`. */
export function applyContentWidth(editor: MarkdownEditorHost): void {
  const base = getFramePart(editor, '.base');
  if (!base) return;
  const width = editor.maxContentWidth;
  const isLimited = !!width && width !== 'none';
  base.toggleAttribute('data-measure', isLimited);
  if (isLimited) base.style.setProperty('--_measure', width);
  else base.style.removeProperty('--_measure');
}
