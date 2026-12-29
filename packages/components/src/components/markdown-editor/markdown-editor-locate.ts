/** From a place in the preview to the source line and column, loaded with the views. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { focusPane, getLineHeight } from './markdown-editor-layout.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import { getMessage } from './markdown-editor-messages.js';
import { getLineTops, getTopOfLine } from './markdown-editor-source-lines.js';
import { resolvePreviewToSource } from './markdown-editor-source-map.js';
import { setSelection } from './markdown-editor-value.js';
import type { WarMarkdownEditorSourceRange } from './markdown-editor-types.js';

/** What keeps its own click: a plain click on it never moves the caret. */
const CONTROLS = 'a, button, input, label, select, summary, textarea';

/** How many characters of the block come before the one under the pointer. */
function getTextOffset(
  block: Element,
  x: number,
  y: number,
): number | undefined {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const isUnder = () =>
    [...(range.getClientRects?.() ?? [])].some(
      (r) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom,
    );
  let before = 0;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const length = node.textContent!.length;
    range.selectNodeContents(node);
    if (isUnder())
      for (let i = 0; i < length; i++) {
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        if (isUnder()) return before + i;
      }
    before += length;
  }
  return undefined;
}

/**
 * The source offset of the word at a text offset of the block: the same
 * occurrence of that word in the block's source. Markup can hide it.
 */
function getWordOffset(
  text: string,
  at: number,
  source: string,
): number | undefined {
  const words = [...text.matchAll(/[\p{L}\p{N}_]+/gu)];
  const word = words.find((w) => at >= w.index && at < w.index + w[0].length);
  if (!word) return undefined;
  const nth = words.filter((w) => w[0] === word[0] && w.index < word.index);
  const found = [...source.matchAll(/[\p{L}\p{N}_]+/gu)].filter(
    (w) => w[0] === word[0],
  )[nth.length];
  return found && found.index + (at - word.index);
}

/** Where the source line of a table row starts; the delimiter line under the header has no row. */
function getRowOffset(
  editor: MarkdownEditorHost,
  range: WarMarkdownEditorSourceRange,
  target: Element,
): number | undefined {
  const row = target.closest?.('tr');
  if (!row) return undefined;
  const lines = editor.text
    .slice(range.start.offset, range.end.offset)
    .split('\n');
  const before = row.rowIndex ? row.rowIndex + 1 : 0;
  return (
    range.start.offset +
    lines.slice(0, before).reduce((sum, line) => sum + line.length + 1, 0)
  );
}

/** The offset in the source for a place in a block, its start when unsure. */
function getSourceOffset(
  editor: MarkdownEditorHost,
  block: Element,
  range: WarMarkdownEditorSourceRange,
  event: Event | undefined,
): number {
  const { offset } = range.start;
  if (!(event instanceof MouseEvent)) return offset;
  const at = getTextOffset(block, event.clientX, event.clientY);
  const source = editor.text.slice(offset, range.end.offset);
  const word =
    at === undefined ? undefined : getWordOffset(block.textContent, at, source);
  if (word !== undefined) return offset + word;
  // Beside the text of a table cell there is no word: its row still tells the line.
  return getRowOffset(editor, range, event.target as Element) ?? offset;
}

/** The mapped block holding an element, or for the gaps the one nearest to the pointer. */
function getBlock(
  editor: MarkdownEditorHost,
  target: Element,
  y: number,
): HTMLElement | null {
  const hit = target.closest<HTMLElement>('[data-line]');
  const host = editor.previewElement;
  if (!host?.contains(target)) return null;
  if (hit && host.contains(hit)) return hit;
  let nearest: HTMLElement | null = null;
  let distance = Infinity;
  for (const block of host.querySelectorAll<HTMLElement>('[data-line]')) {
    const box = block.getBoundingClientRect();
    const away = Math.max(box.top - y, y - box.bottom, 0);
    if (away < distance) [nearest, distance] = [block, away];
  }
  return nearest;
}

/** Puts the caret at an offset of the source, shows it and says where it went. */
export function applyCaret(editor: MarkdownEditorHost, offset: number): void {
  // Without a source pane the selection is kept for when there is one.
  setSelection(editor, offset);
  focusPane(editor, 'source');
  const area = editor.sourceElement;
  if (!area) return;
  const line = editor.text.slice(0, offset).split('\n').length - 1;
  const lineHeight = getLineHeight(editor);
  const top = getTopOfLine(
    getLineTops(area, lineHeight, editor.lineWrapping),
    line,
  );
  const pane =
    area.scrollHeight > area.clientHeight ? area : area.closest('.pane')!;
  pane.scrollTop = Math.max(0, top - pane.clientHeight / 2);
  getMarkdownEditorInternals(editor).dialectAnnouncement =
    `${getMessage(editor, 'movedToLine', 'Moved to line')} ${line + 1}`;
  editor.requestUpdate();
}

/**
 * Announces the place of an element of the preview as `war-previewactivate`
 * and, unless a listener cancels it, moves the caret there.
 */
export function applyLocate(
  editor: MarkdownEditorHost,
  target: Element,
  event?: Event,
  isMoving = true,
): boolean {
  const y = event instanceof MouseEvent ? event.clientY : 0;
  const element = getBlock(editor, target, y);
  const range = element && resolvePreviewToSource(editor, element);
  if (!range) return false;
  const offset = getSourceOffset(editor, element, range, event);
  const before = editor.text.slice(0, offset).split('\n');
  const proceed = editor.emit(
    'previewactivate',
    {
      element,
      range,
      event,
      line: before.length,
      column: before[before.length - 1]!.length + 1,
    },
    { cancelable: true },
  );
  if (proceed && isMoving) applyCaret(editor, offset);
  return proceed;
}

/** Locates on the click the trigger asks for; links and controls keep theirs. */
export function handleLocateClick(
  editor: MarkdownEditorHost,
  event: MouseEvent,
): void {
  const target = event.target as Element;
  const trigger = editor.jumpTrigger;
  if (!editor.jumpToSource) return;
  if (trigger === 'modifier-click') {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
  } else if (trigger !== 'click' || target.closest(CONTROLS)) return;
  applyLocate(editor, target, event);
}

/** The keyboard way: Alt+Enter locates the focused element, or the first one in view. */
export function handleLocateKey(
  editor: MarkdownEditorHost,
  event: KeyboardEvent,
): void {
  if (!event.altKey || event.key !== 'Enter' || !editor.jumpToSource) return;
  const preview = editor.previewElement;
  if (!preview) return;
  const focused = (editor.renderRoot as ShadowRoot).activeElement;
  const top = preview.parentElement!.getBoundingClientRect().top;
  const target =
    focused && focused !== preview && preview.contains(focused)
      ? focused
      : [...preview.querySelectorAll('[data-line]')].find(
          (block) => block.getBoundingClientRect().bottom >= top,
        );
  if (!target) return;
  event.preventDefault();
  applyLocate(editor, target);
}
