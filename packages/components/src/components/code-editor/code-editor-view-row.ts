import type * as codeView from '@warlockcode/warui-core/code-view';
import type { EditorMark } from './code-editor-bridge.js';

/** Everything that decides how one line looks. */
export interface RowData {
  number: number;
  text: string;
  tokens: readonly codeView.CodeToken[] | undefined;
  marks: readonly EditorMark[];
  isActive: boolean;
}

/** A painted line that remembers what it shows. */
export interface EditorRow extends HTMLDivElement {
  data?: RowData;
}

/** True when a row already shows this data. */
export function isSameRow(a: RowData | undefined, b: RowData): boolean {
  return (
    !!a &&
    a.text === b.text &&
    a.number === b.number &&
    a.tokens === b.tokens &&
    a.isActive === b.isActive &&
    a.marks.length === b.marks.length &&
    a.marks.every((mark, i) => isSameMark(mark, b.marks[i]!))
  );
}

function isSameMark(a: EditorMark, b: EditorMark): boolean {
  return a.start === b.start && a.end === b.end && a.cls === b.cls;
}

/** The classes of the stretch of a line that starts at `from`. */
function getClasses(data: RowData, from: number): string {
  const classes: string[] = [];
  const token = data.tokens?.find((t) => t.start <= from && t.end > from);
  if (token && token.category !== 'text') classes.push(`t-${token.category}`);
  for (const mark of data.marks)
    if (mark.start <= from && mark.end > from) classes.push(mark.cls);
  return classes.join(' ');
}

/** The text of a line cut at token and mark edges; always text nodes, never markup. */
function createSegments(data: RowData, document: Document): Node[] {
  const { text } = data;
  const cuts = new Set([0, text.length]);
  for (const range of [...(data.tokens ?? []), ...data.marks])
    for (const at of [range.start, range.end])
      if (at > 0 && at < text.length) cuts.add(at);
  const points = [...cuts].sort((a, b) => a - b);
  return points.slice(0, -1).map((from, i) => {
    const part = text.slice(from, points[i + 1]);
    const classes = getClasses(data, from);
    if (!classes) return document.createTextNode(part);
    const span = document.createElement('span');
    span.className = classes;
    span.textContent = part;
    return span;
  });
}

/** An empty row: a number and a text holder. */
export function createRow(document: Document): EditorRow {
  const row: EditorRow = document.createElement('div');
  row.className = 'row';
  const number = document.createElement('span');
  number.className = 'num';
  number.setAttribute('part', 'line-number');
  const text = document.createElement('span');
  text.className = 'text';
  row.append(number, text);
  return row;
}

/** Writes the data into a row, unless it already shows it. */
export function updateRow(
  row: EditorRow,
  data: RowData,
  severity: string | undefined,
): void {
  const number = row.firstElementChild as HTMLElement;
  if (severity) number.dataset.severity = severity;
  else delete number.dataset.severity;
  if (isSameRow(row.data, data)) return;
  row.data = data;
  row.setAttribute('part', data.isActive ? 'line active' : 'line');
  row.toggleAttribute('data-active', data.isActive);
  number.textContent = String(data.number);
  row.lastElementChild!.replaceChildren(
    ...createSegments(data, row.ownerDocument),
  );
}
