/** Shows the matches without touching the text: a layer behind the source and ranges in the rendered views. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import { getTextMatches } from './markdown-editor-find-matches.js';
import {
  getFindSession,
  type MarkdownEditorFindSession,
} from './markdown-editor-find-session.js';
import { mdEscape } from './md-sanitize.js';

const ALL = 'war-markdown-find';
const CURRENT = 'war-markdown-find-current';
/** Marks drawn around the current match; more would slow a large document down. */
const MAX_MARKS = 2000;
const ranges = new WeakMap<object, Range[]>();
const layers = new WeakMap<object, { key: string }>();

/** The source text with a `<mark>` around each match. */
function formatLayer(session: MarkdownEditorFindSession): string {
  const first = Math.max(0, session.current - MAX_MARKS / 2);
  let out = '';
  let last = 0;
  session.matches.slice(first, first + MAX_MARKS).forEach((match, index) => {
    const mark =
      first + index === session.current ? '<mark data-current>' : '<mark>';
    out +=
      mdEscape(session.text.slice(last, match.start)) +
      mark +
      mdEscape(match.text) +
      '</mark>';
    last = match.end;
  });
  return out + mdEscape(session.text.slice(last)) + '\n';
}

/** Draws the layer behind the source textarea, or removes it. */
function renderSourceMarks(
  editor: MarkdownEditorHost,
  session: MarkdownEditorFindSession,
): void {
  const textarea = editor.sourceElement;
  let layer = editor.renderRoot.querySelector<HTMLElement>('.find-marks');
  if (!textarea || !session.matches.length) return layer?.remove();
  if (!layer) {
    layer = textarea.ownerDocument.createElement('pre');
    layer.className = 'find-marks';
    layer.setAttribute('aria-hidden', 'true');
    textarea.parentElement!.prepend(layer);
    textarea.addEventListener('scroll', () => syncMarkScroll(editor), {
      passive: true,
    });
    // Its width changes with the editor's and when a scrollbar comes or goes.
    if (typeof ResizeObserver !== 'undefined')
      new ResizeObserver(() => syncMarkScroll(editor)).observe(textarea);
  }
  layer.dir = editor.dir || '';
  const key = `${session.searched}\n${session.current}\n${session.text}`;
  if (layers.get(layer)?.key !== key) {
    layer.innerHTML = formatLayer(session);
    layers.set(layer, { key });
  }
  syncMarkScroll(editor);
}

/** Keeps the layer as wide as the textarea without its scrollbar, and scrolled like it. */
function syncMarkScroll(editor: MarkdownEditorHost): void {
  const textarea = editor.sourceElement;
  const layer = editor.renderRoot.querySelector<HTMLElement>('.find-marks');
  if (!textarea || !layer) return;
  // A wider layer wraps at other places than the textarea does.
  if (textarea.clientWidth)
    layer.style.inlineSize = `${textarea.clientWidth}px`;
  layer.scrollTop = textarea.scrollTop;
  layer.scrollLeft = textarea.scrollLeft;
}

/** The document's highlight of a name, shared by every editor; undefined where unsupported. */
function getHighlight(name: string): Highlight | undefined {
  if (
    typeof Highlight === 'undefined' ||
    typeof CSS === 'undefined' ||
    !CSS.highlights
  )
    return undefined;
  let highlight = CSS.highlights.get(name);
  if (!highlight) CSS.highlights.set(name, (highlight = new Highlight()));
  return highlight;
}

/** The ranges of the query in the text of a rendered view. */
function createViewRanges(
  root: HTMLElement,
  session: MarkdownEditorFindSession,
): Range[] {
  const walker = root.ownerDocument.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
  );
  const nodes: { node: Text; start: number }[] = [];
  let text = '';
  for (
    let node = walker.nextNode() as Text | null;
    node;
    node = walker.nextNode() as Text | null
  ) {
    nodes.push({ node, start: text.length });
    text += node.data;
  }
  let index = 0;
  return getTextMatches(text, session.query, session.options)
    .matches.slice(0, MAX_MARKS)
    .map((match) => {
      const range = root.ownerDocument.createRange();
      while (nodes[index + 1] && nodes[index + 1]!.start <= match.start)
        index++;
      range.setStart(nodes[index]!.node, match.start - nodes[index]!.start);
      let end = index;
      while (nodes[end + 1] && nodes[end + 1]!.start < match.end) end++;
      range.setEnd(nodes[end]!.node, match.end - nodes[end]!.start);
      return range;
    });
}

/** The range in a view that stands for the current source match: the same one inside the same block. */
function getCurrentRange(
  view: Range[],
  session: MarkdownEditorFindSession,
): Range | undefined {
  const match = session.matches[session.current];
  if (!match) return undefined;
  const line = match.line - 1;
  const inBlock = view.filter((range) => {
    const block =
      range.startContainer.parentElement?.closest<HTMLElement>('[data-line]');
    return (
      block &&
      Number(block.dataset['line']) <= line &&
      line < Number(block.dataset['end'])
    );
  });
  if (!inBlock.length) return view[Math.min(session.current, view.length - 1)];
  const blockLine = Number(
    inBlock[0]!.startContainer.parentElement!.closest<HTMLElement>(
      '[data-line]',
    )!.dataset['line'],
  );
  const nth = session.matches
    .slice(0, session.current)
    .filter((other) => other.line - 1 >= blockLine).length;
  return inBlock[Math.min(nth, inBlock.length - 1)];
}

/** Takes the editor's ranges out of the document's highlights, which would else keep them alive. */
export function closeFindHighlights(editor: MarkdownEditorHost): void {
  const all = getHighlight(ALL);
  const current = getHighlight(CURRENT);
  for (const range of ranges.get(editor) ?? []) {
    all?.delete(range);
    current?.delete(range);
  }
  ranges.delete(editor);
}

/** Marks the matches in the preview or the rich surface, and returns the current one. */
function renderViewMarks(
  editor: MarkdownEditorHost,
  session: MarkdownEditorFindSession,
): Range | undefined {
  const all = getHighlight(ALL);
  const current = getHighlight(CURRENT);
  closeFindHighlights(editor);
  const root =
    editor.currentMode === 'wysiwyg'
      ? editor.richElement
      : editor.previewElement;
  if (!root || !session.matches.length) return undefined;
  const view = createViewRanges(root, session);
  ranges.set(editor, view);
  const active = getCurrentRange(view, session);
  for (const range of view) (range === active ? current : all)?.add(range);
  return active;
}

/** Scrolls a pane so that a box is inside it, centred when it was not. */
function applyPaneScroll(pane: HTMLElement, box: DOMRect): void {
  const frame = pane.getBoundingClientRect();
  if (box.top >= frame.top && box.bottom <= frame.bottom) return;
  pane.scrollTop += box.top - frame.top - frame.height / 2;
}

/** Brings both pictures of the matches up to date, and into view after a move. */
export function syncFindHighlights(editor: MarkdownEditorHost): void {
  const session = getFindSession(editor);
  renderSourceMarks(editor, session);
  const active = renderViewMarks(editor, session);
  if (!session.isRevealPending) return;
  session.isRevealPending = false;
  const textarea = editor.sourceElement;
  const mark = editor.renderRoot.querySelector(
    '.find-marks mark[data-current]',
  );
  if (textarea && mark) {
    applyPaneScroll(textarea, mark.getBoundingClientRect());
    syncMarkScroll(editor);
  }
  const block = active?.startContainer.parentElement;
  const pane = block?.closest<HTMLElement>('.preview, .rich');
  if (!textarea && block && pane)
    applyPaneScroll(pane, block.getBoundingClientRect());
}
