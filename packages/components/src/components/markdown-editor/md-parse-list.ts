import { isBlockStart } from './md-parse-definitions.js';
import { FENCE, HR, getIndent, isBlank, ITEM } from './md-parse-lines.js';
import {
  type MdBlock,
  type MdDocument,
  type MdListItem,
} from './md-parse-types.js';
import { parseBlocks } from './md-parse-blocks.js';

/** Tells whether a list item marker has the same kind (bullet or ordered delimiter) as the list. */
function isSameKind(match: RegExpExecArray, ordered: boolean, delim: string): boolean {
  return ordered
    ? /^\d/.test(match[2]!) && match[2]!.slice(-1) === delim
    : match[2] === delim;
}

/** Collects the lines that belong to one list item and returns them with the index after the item. */
function getItemBody(
  lines: string[],
  start: number,
  contentOffset: number,
  firstLine: string,
  doc: MdDocument,
): { body: string[]; end: number } {
  const n = lines.length;
  const body: string[] = [firstLine];
  let j = start + 1;
  let hasBlank = false;
  while (j < n) {
    const l = lines[j]!;
    if (isBlank(l)) {
      body.push('');
      j++;
      hasBlank = true;
      continue;
    }
    if (getIndent(l) >= contentOffset) {
      body.push(l.slice(contentOffset));
      hasBlank = false;
      j++;
      continue;
    }
    if (
      !hasBlank &&
      !ITEM.test(l) &&
      !isBlockStart(l, doc, true) &&
      body.length
    ) {
      body.push(l.trim());
      j++;
      continue;
    }
    break;
  }
  let trailing = 0;
  while (body.length && isBlank(body[body.length - 1]!)) {
    body.pop();
    trailing++;
  }
  // An empty marker line is popped with the blanks: the item still takes it.
  return { body, end: Math.max(j - trailing, start + 1) };
}

/** Strips a task checkbox from the first line and returns whether it is checked, or null when absent. */
function getTaskMarker(body: string[], doc: MdDocument): boolean | null {
  if (!doc.dialect.taskLists) return null;
  const t = /^\[([ xX])\](?:\s+|$)/.exec(body[0]!);
  if (!t) return null;
  body[0] = body[0]!.slice(t[0].length);
  return t[1] !== ' ';
}

/** Tells whether a blank line sits inside the item, outside fenced code. */
function hasInnerBlank(body: string[]): boolean {
  return body.some(
    (l, k) =>
      isBlank(l) && k > 0 && k < body.length - 1 && !isFenceInside(body, k),
  );
}

/** Returns the line of the next item of the same list after blank lines (which make the list loose), or -1 when there is none. */
function getNextItem(lines: string[], from: number, ordered: boolean, delim: string): number {
  let k = from;
  while (k < lines.length && isBlank(lines[k]!)) k++;
  if (k === from || k >= lines.length || !ITEM.test(lines[k]!)) return -1;
  const same =
    isSameKind(ITEM.exec(lines[k]!)!, ordered, delim) && !HR.test(lines[k]!);
  return same ? k : -1;
}

/** Parses a list starting at a line into a list block with its items. */
export function parseList(
  lines: string[],
  at: number,
  base: number,
  doc: MdDocument,
): { block: MdBlock; next: number } {
  const first = ITEM.exec(lines[at]!)!;
  const ordered = /^\d/.test(first[2]!);
  const delim = ordered ? first[2]!.slice(-1) : first[2]!;
  const start = ordered ? parseInt(first[2]!, 10) : 1;
  const items: MdListItem[] = [];
  let isTight = true;
  let i = at;
  const n = lines.length;
  while (i < n) {
    const m = ITEM.exec(lines[i]!);
    if (!m || !isSameKind(m, ordered, delim) || HR.test(lines[i]!)) break;
    const width = m[1]!.length + m[2]!.length;
    const gap = m[3]!.length;
    const contentOffset = width + (m[4]!.trim() === '' || gap > 4 ? 1 : gap);
    const first0 = m[4]!.length ? lines[i]!.slice(contentOffset) : '';
    const { body, end } = getItemBody(lines, i, contentOffset, first0, doc);
    const task = getTaskMarker(body, doc);
    if (hasInnerBlank(body)) isTight = false;
    items.push({
      task,
      children: parseBlocks(body, base + i, doc),
      line: base + i,
    });
    i = end;
    const next = getNextItem(lines, i, ordered, delim);
    if (next >= 0) {
      isTight = false;
      i = next;
    }
  }
  return {
    block: {
      t: 'list',
      ordered,
      start,
      delim,
      tight: isTight,
      items,
      line: base + at,
      end: base + i,
    },
    next: i,
  };
}

/** True when a code fence opens inside the given item lines and never closes. */
export function isFenceInside(body: string[], at: number): boolean {
  let isOpen = false;
  for (let k = 0; k < at; k++) if (FENCE.test(body[k]!)) isOpen = !isOpen;
  return isOpen;
}
