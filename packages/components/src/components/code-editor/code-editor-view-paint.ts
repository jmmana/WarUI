import { getBridge } from './code-editor-shared.js';
import type { CodeEditorHost, EditorMark } from './code-editor-bridge.js';
import { getLineColumn } from './code-editor-position.js';
import { createRow, updateRow, type EditorRow } from './code-editor-view-row.js';

/** Rows painted above and below the visible ones. */
const OVERSCAN = 8;
const EMPTY: EditorMark[] = [];

/** What a painter remembers between two paints. */
export interface PaintCache {
  text: string;
  lines: string[];
}

/** The metrics of the text area that decide which lines are visible. */
interface Box {
  top: number;
  lineHeight: number;
}

function getBox(input: HTMLTextAreaElement): Box {
  const style = input.ownerDocument.defaultView?.getComputedStyle(input);
  return {
    top: parseFloat(style?.paddingTop ?? '') || 8,
    lineHeight: parseFloat(style?.lineHeight ?? '') || 20,
  };
}

/** The first and last line to paint; every line when lines wrap. */
function getRange(
  host: CodeEditorHost,
  input: HTMLTextAreaElement,
  box: Box,
  total: number,
): [number, number] {
  if (host.wrap) return [0, total];
  const visible = Math.ceil((input.clientHeight || 600) / box.lineHeight);
  const first = Math.floor((input.scrollTop - box.top) / box.lineHeight);
  const start = Math.max(0, Math.min(total - 1, first - OVERSCAN));
  return [start, Math.min(total, start + visible + OVERSCAN * 2)];
}

/** The marks of every source, by line. */
function getMarks(host: CodeEditorHost): Map<number, EditorMark[]> {
  const byLine = new Map<number, EditorMark[]>();
  for (const list of getBridge(host).marks.values())
    for (const mark of list) {
      const line = byLine.get(mark.line);
      if (line) line.push(mark);
      else byLine.set(mark.line, [mark]);
    }
  return byLine;
}

/** The worst severity of each line, from the underline marks. */
function getSeverity(marks: readonly EditorMark[]): string | undefined {
  for (const severity of ['error', 'warning', 'info'])
    if (marks.some((mark) => mark.cls === `d-${severity}`)) return severity;
  return undefined;
}

/** Adds or removes rows until there are `count`. */
function syncRowCount(holder: Element, count: number): void {
  while (holder.childElementCount > count) holder.lastElementChild!.remove();
  while (holder.childElementCount < count)
    holder.append(createRow(holder.ownerDocument));
}

/** Writes the visible lines into their rows. */
function renderRows(
  host: CodeEditorHost,
  holder: Element,
  lines: readonly string[],
  [start, end]: [number, number],
): void {
  const state = getBridge(host).state();
  const active = host.highlightActiveLine
    ? getLineColumn(state.text, state.end).line
    : -1;
  const tokens = getBridge(host).tokenize?.(lines, end);
  const marks = getMarks(host);
  syncRowCount(holder, end - start);
  for (let i = start; i < end; i++) {
    const rowMarks = marks.get(i) ?? EMPTY;
    updateRow(
      holder.children[i - start] as EditorRow,
      {
        number: i + 1,
        text: lines[i]!,
        tokens: tokens?.[i],
        marks: rowMarks,
        isActive: i === active,
      },
      getSeverity(rowMarks),
    );
  }
}

/** Places the layer and the rows where the text area shows its text. */
function applyRowPlacement(
  input: HTMLTextAreaElement,
  layer: HTMLElement,
  holder: HTMLElement,
  offset: number,
): void {
  layer.style.width = `${input.clientWidth}px`;
  layer.style.height = `${input.clientHeight}px`;
  holder.style.top = `${offset - input.scrollTop}px`;
  holder.style.setProperty('--shift', `${-input.scrollLeft}px`);
}

/** Paints the lines the reader can see over the text area. */
export function renderLayer(host: CodeEditorHost, cache: PaintCache): void {
  const input = getBridge(host).input();
  const layer = host.renderRoot.querySelector<HTMLElement>('.layer');
  if (!input || !layer) return;
  let holder = layer.firstElementChild as HTMLElement | null;
  if (!holder) {
    holder = layer.ownerDocument.createElement('div');
    holder.className = 'rows';
    layer.append(holder);
  }
  if (input.value !== cache.text || !cache.lines.length) {
    cache.text = input.value;
    cache.lines = input.value.split('\n');
  }
  const box = getBox(input);
  const range = getRange(host, input, box, cache.lines.length);
  renderRows(host, holder, cache.lines, range);
  applyRowPlacement(input, layer, holder, box.top + range[0] * box.lineHeight);
  input.parentElement!.toggleAttribute('data-painted', input.value !== '');
}
