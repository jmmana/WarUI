/** Steps, position mapping, transactions, selections and immutable editor state. */
import {
  buildDoc,
  docSize,
  resolvePos,
  stableStringify,
  textblocks,
  tokensOf,
  type RichTextToken,
} from './rte-doc.js';
import {
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';

export interface RichTextSelection {
  type: 'text' | 'node' | 'all' | 'gap' | (string & {});
  anchor?: number;
  head?: number;
  from?: number;
  to?: number;
  pos?: number;
  [key: string]: unknown;
}

export const textSel = (anchor: number, head = anchor): RichTextSelection => ({
  type: 'text',
  anchor,
  head,
});
/** Executes selRange. */
export function selRange(
  sel: RichTextSelection,
  doc: RichTextNode,
): { from: number; to: number } {
  const size = docSize(doc);
  switch (sel.type) {
    case 'text': {
      const a = sel['anchor'] as number;
      const h = sel['head'] as number;
      return { from: Math.min(a, h), to: Math.max(a, h) };
    }
    case 'node': {
      const from = sel['from'] as number;
      return { from, to: from + nodeSizeAt(doc, from) };
    }
    case 'all':
      return { from: 0, to: size };
    case 'gap':
      return { from: sel['pos'] as number, to: sel['pos'] as number };
    default:
      return {
        from: Number(sel['from'] ?? 0),
        to: Number(sel['to'] ?? sel['from'] ?? 0),
      };
  }
}
/** The size of the node whose first token is at `pos`. */
export function nodeSizeAt(doc: RichTextNode, pos: number): number {
  const tokens = tokensOf(doc);
  const t = tokens[pos];
  if (!t) return 0;
  if (t.k !== 'o') return 1;
  let depth = 0;
  for (let i = pos; i < tokens.length; i++) {
    const k = tokens[i]!.k;
    if (k === 'o') depth++;
    else if (k === 'c' && --depth === 0) return i - pos + 1;
  }
  return tokens.length - pos;
}
export const selEmpty = (
  sel: RichTextSelection,
  doc: RichTextNode,
): boolean => {
  const r = selRange(sel, doc);
  return r.from === r.to;
};
/** Executes selEquals. */
export function selEquals(a: RichTextSelection, b: RichTextSelection): boolean {
  return stableStringify(a) === stableStringify(b);
}
/** Whether a position can hold a text caret (inside a textblock). */
export function isTextPos(
  doc: RichTextNode,
  schema: RichTextSchema,
  pos: number,
): boolean {
  if (pos < 0 || pos > docSize(doc)) return false;
  return !!schema.nodes[resolvePos(doc, pos).parentType]?.isTextblock;
}
/** The nearest valid text position to `pos` (searching in `dir` first). */
export function nearestTextPos(
  doc: RichTextNode,
  schema: RichTextSchema,
  pos: number,
  dir = 1,
): number | null {
  const size = docSize(doc);
  const p = Math.min(size, Math.max(0, pos));
  for (let d = 0; d <= size; d++) {
    for (const s of dir > 0 ? [1, -1] : [-1, 1]) {
      const c = p + d * s;
      if (c >= 0 && c <= size && isTextPos(doc, schema, c)) return c;
    }
  }
  return null;
}
/** Makes a selection valid in `doc`: positions clamped, carets moved into text. */
export function validSelection(
  doc: RichTextNode,
  schema: RichTextSchema,
  sel: RichTextSelection,
): RichTextSelection {
  const size = docSize(doc);
  if (sel.type === 'all' || sel.type === 'gap') {
    if (sel.type === 'gap') {
      const pos = Math.min(size, Math.max(0, sel['pos'] as number));
      return { type: 'gap', pos };
    }
    return sel;
  }
  if (sel.type === 'node') {
    const from = sel['from'] as number;
    const t = tokensOf(doc)[from];
    if (t && (t.k === 'l' || t.k === 'o')) return sel;
    const p = nearestTextPos(doc, schema, from);
    return p === null ? { type: 'all' } : textSel(p);
  }
  const a = sel['anchor'] as number;
  const h = sel['head'] as number;
  const fix = (v: number, dir: number): number =>
    isTextPos(doc, schema, v) ? v : (nearestTextPos(doc, schema, v, dir) ?? 0);
  return textSel(fix(a, a <= h ? 1 : -1), fix(h, h < a ? -1 : 1));
}

