/** Scroll sync between the panes of the split view, loaded with the other views. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getLineHeight } from './markdown-editor-layout.js';
import {
  getLineAt,
  getLineTops,
  getTopOfLine,
} from './markdown-editor-source-lines.js';

type Origin = 'source' | 'preview';

interface SyncState {
  /** The pane the user scrolled last. */
  origin: Origin;
  frame?: number;
  /** Where the sync itself left each pane, so that its echo is not taken for the user. */
  written: WeakMap<Element, number>;
}

const states = new WeakMap<MarkdownEditorHost, SyncState>();

/** True when scroll sync is on and its direction allows the origin to drive the other pane. */
function isScrollSyncAllowed(
  editor: MarkdownEditorHost,
  origin: Origin,
): boolean {
  if (!editor.syncScroll || editor.syncScrollLocked) return false;
  const direction = editor.syncScrollDirection;
  return direction === 'both' || direction.startsWith(origin);
}

/** The element that scrolls on each side: a highlighted source grows, and its pane scrolls instead. */
function getScrollers(
  editor: MarkdownEditorHost,
): Record<Origin, HTMLElement> | undefined {
  const area = editor.sourceElement;
  const preview = editor.previewElement?.parentElement;
  if (!area || !preview) return undefined;
  const pane = area.closest<HTMLElement>('.pane')!;
  const source = area.scrollHeight > area.clientHeight ? area : pane;
  return { source, preview };
}

/** The mapped blocks of the preview, each with where it starts in the pane's content. */
function getBlockTops(editor: MarkdownEditorHost, pane: HTMLElement) {
  const origin = pane.getBoundingClientRect().top - pane.scrollTop;
  return [...editor.previewElement!.children]
    .filter((block) => block.hasAttribute('data-line'))
    .map((block) => {
      const box = block.getBoundingClientRect();
      return {
        line: Number(block.getAttribute('data-line')),
        end: Number(block.getAttribute('data-end')),
        top: box.top - origin,
        height: box.height,
      };
    });
}

/** Where the preview has to be for the line at the top of the source. */
function getPreviewTop(
  editor: MarkdownEditorHost,
  line: number,
  preview: HTMLElement,
): number {
  if (line <= 0) return 0;
  const blocks = getBlockTops(editor, preview);
  const block = blocks.filter((b) => b.line <= line).pop();
  if (!block) return 0;
  const passed = (line - block.line) / Math.max(1, block.end - block.line);
  return block.top + Math.min(passed, 1) * block.height;
}

/** The source line shown at the top of the preview. */
function getPreviewLine(
  editor: MarkdownEditorHost,
  preview: HTMLElement,
): number {
  const at = preview.scrollTop;
  if (at <= 0) return 0;
  const block = getBlockTops(editor, preview).find(
    (b) => b.top + b.height > at,
  );
  if (!block) return Number.MAX_SAFE_INTEGER;
  const passed = Math.max(0, (at - block.top) / Math.max(1, block.height));
  return block.line + passed * Math.max(0, block.end - block.line);
}

/** How far below the top of what scrolls the first line of the source starts. */
function getTextOffset(area: HTMLElement, scroller: HTMLElement): number {
  const padding = parseFloat(getComputedStyle(area).paddingTop) || 0;
  if (scroller === area) return padding;
  const above =
    area.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
  return above + scroller.scrollTop + padding;
}

/** Moves the follower of one scroll and returns the source line the panes now share. */
function applyFollow(
  editor: MarkdownEditorHost,
  origin: Origin,
  from: HTMLElement,
  to: HTMLElement,
): number {
  const room = (el: HTMLElement) => Math.max(0, el.scrollHeight - el.clientHeight);
  const lineHeight = getLineHeight(editor);
  const tops = getLineTops(
    editor.sourceElement!,
    lineHeight,
    editor.lineWrapping,
  );
  const isBySource = origin === 'source';
  const offset = getTextOffset(editor.sourceElement!, isBySource ? from : to);
  const line = isBySource
    ? getLineAt(tops, from.scrollTop - offset)
    : getPreviewLine(editor, from);
  if (editor.syncScrollMode === 'proportional')
    to.scrollTop = (from.scrollTop / Math.max(1, room(from))) * room(to);
  else if (from.scrollTop > 0 && from.scrollTop >= room(from) - 1)
    to.scrollTop = room(to);
  else if (isBySource) to.scrollTop = getPreviewTop(editor, line, to);
  else to.scrollTop = line > 0 ? getTopOfLine(tops, line) + offset : 0;
  return Math.min(line, tops.length - 2);
}

/** Runs the sync planned for this frame. */
function handleSyncFrame(editor: MarkdownEditorHost, state: SyncState): void {
  state.frame = undefined;
  const panes = getScrollers(editor);
  if (!panes || !isScrollSyncAllowed(editor, state.origin)) return;
  const from = panes[state.origin];
  const to = panes[state.origin === 'source' ? 'preview' : 'source'];
  const before = to.scrollTop;
  const line = applyFollow(editor, state.origin, from, to);
  state.written.set(to, to.scrollTop);
  if (to.scrollTop !== before)
    editor.emit('previewscrollsync', {
      origin: state.origin,
      line: Math.floor(line) + 1,
      top: panes.preview.scrollTop,
    });
}

/** Makes the other pane of the split view follow the origin, once a frame. */
export function syncFrom(editor: MarkdownEditorHost, origin: Origin): void {
  if (!isScrollSyncAllowed(editor, origin)) return;
  const panes = getScrollers(editor);
  if (!panes) return;
  const state = states.get(editor) ?? {
    origin,
    written: new WeakMap<Element, number>(),
  };
  states.set(editor, state);
  const from = panes[origin];
  const echo = state.written.get(from);
  if (echo !== undefined && Math.abs(from.scrollTop - echo) < 1) return;
  state.written.delete(from);
  state.origin = origin;
  state.frame ??= requestAnimationFrame(() => handleSyncFrame(editor, state));
}

/**
 * Listens to the panes themselves, which scroll without telling their content,
 * and reports a change of the lock or the direction.
 */
export function applyScrollSync(
  editor: MarkdownEditorHost,
  changed: Map<PropertyKey, unknown>,
): void {
  const root = editor.renderRoot;
  for (const origin of ['source', 'preview'] as const) {
    const pane = root.querySelector<HTMLElement>(`.pane[data-pane="${origin}"]`);
    if (pane)
      pane.onscroll = () => {
        if (editor.currentMode === 'split') syncFrom(editor, origin);
      };
  }
  const isChange = ['syncScrollLocked', 'syncScrollDirection', 'syncScroll']
    .some((name) => changed.get(name) !== undefined);
  if (isChange)
    editor.emit('scrollsyncchange', {
      locked: editor.syncScrollLocked,
      direction: editor.syncScroll ? editor.syncScrollDirection : 'none',
    });
}
