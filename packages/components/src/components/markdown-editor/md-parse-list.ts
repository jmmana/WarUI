import { isBlockStart } from './md-parse-definitions.js';
import { FENCE, HR, getIndent, isBlank, ITEM } from './md-parse-lines.js';
import {
  type MdBlock,
  type MdDocument,
  type MdListItem,
} from './md-parse-types.js';
import { parseBlocks } from './md-parse-blocks.js';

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
    if (!m) break;
    const sameKind = ordered
      ? /^\d/.test(m[2]!) && m[2]!.slice(-1) === delim
      : m[2] === delim;
    if (!sameKind || HR.test(lines[i]!)) break;
    const markerWidth = m[1]!.length + m[2]!.length;
    const gap = m[3]!.length;
    const contentOffset =
      m[4]!.trim() === '' ? markerWidth + 1 : markerWidth + (gap > 4 ? 1 : gap);
    const body: string[] = [m[4]!.length ? lines[i]!.slice(contentOffset) : ''];
    let j = i + 1;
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
    j -= trailing;
    let task: boolean | null = null;
    if (doc.dialect.taskLists) {
      const t = /^\[([ xX])\](?:\s+|$)/.exec(body[0]!);
      if (t) {
        task = t[1] !== ' ';
        body[0] = body[0]!.slice(t[0].length);
      }
    }
    if (
      body.some(
        (l, k) =>
          isBlank(l) && k > 0 && k < body.length - 1 && !isFenceInside(body, k),
      )
    )
      isTight = false;
    items.push({
      task,
      children: parseBlocks(body, base + i, doc),
      line: base + i,
    });
    i = j;
    // A blank line between items makes the list loose.
    let k = i;
    while (k < n && isBlank(lines[k]!)) k++;
    if (k > i && k < n && ITEM.test(lines[k]!)) {
      const nm = ITEM.exec(lines[k]!)!;
      const same = ordered
        ? /^\d/.test(nm[2]!) && nm[2]!.slice(-1) === delim
        : nm[2] === delim;
      if (same && !HR.test(lines[k]!)) {
        isTight = false;
        i = k;
      }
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
