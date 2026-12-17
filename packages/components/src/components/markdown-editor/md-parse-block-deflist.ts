import { parseBlocks } from './md-parse-blocks.js';
import { parseInline } from './md-parse-inline.js';
import { getIndent, isBlank } from './md-parse-lines.js';
import { type MdBlock, type MdInline } from './md-parse-types.js';
import type { BlockCursor } from './md-parse-block-cursor.js';

/** Appends the indented continuation lines of one definition to body; returns the index after them. */
export function collectDefinitionBody(lines: string[], body: string[], from: number): number {
  const n = lines.length;
  let k = from;
  while (k < n) {
    const l = lines[k]!;
    if (!isBlank(l) && getIndent(l) >= 2) {
      body.push(l.replace(/^ {1,4}/, ''));
      k++;
    } else if (
      isBlank(l) &&
      k + 1 < n &&
      !isBlank(lines[k + 1]!) &&
      getIndent(lines[k + 1]!) >= 2
    ) {
      body.push('');
      k++;
    } else break;
  }
  return k;
}

/** Reads a definition list starting at the cursor line; returns the next line index, or null when there is none. */
export function parseDefinitionList(cursor: BlockCursor): number | null {
  const { lines, base, doc, out, i, n } = cursor;
  const items: { term: MdInline[]; termRaw: string; defs: MdBlock[][] }[] =
    [];
  const DEF = /^ {0,3}:[ \t]+/;
  let k = i;
  const defAfter = (at: number): number =>
    at < n && DEF.test(lines[at]!)
      ? at
      : at + 1 < n && isBlank(lines[at]!) && DEF.test(lines[at + 1]!)
        ? at + 1
        : -1;
  while (
    k < n &&
    !isBlank(lines[k]!) &&
    !DEF.test(lines[k]!) &&
    defAfter(k + 1) >= 0
  ) {
    const defs: MdBlock[][] = [];
    const termAt = k;
    const term = parseInline(lines[k]!.trim(), doc);
    k = defAfter(k + 1);
    while (k < n && DEF.test(lines[k]!)) {
      const start = k;
      const body = [lines[k]!.replace(DEF, '')];
      k = collectDefinitionBody(lines, body, k + 1);
      defs.push(parseBlocks(body, base + start, doc));
      if (k < n && isBlank(lines[k]!) && defAfter(k) >= 0) k = defAfter(k);
    }
    items.push({ term, termRaw: lines[termAt]!.trim(), defs });
    while (
      k < n &&
      isBlank(lines[k]!) &&
      k + 1 < n &&
      !isBlank(lines[k + 1]!) &&
      defAfter(k + 2) >= 0
    )
      k++;
  }
  if (items.length) {
    out.push({ t: 'deflist', items, line: base + i, end: base + k });
    return k;
  }
  return null;
}
