/** Editing commands: pure functions from a state to a transaction (or null when not applicable). */
import {
  nodeEnd,
  resolvePos,
  sameMark,
  textblocks,
  tokensOf,
  type RichTextToken,
} from './rte-doc.js';
import { parseSize, stepSize, type RichTextSizeConfig } from './rte-marks.js';
import {
  attrStr,
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';
import {
  createState,
  selRange,
  textSel,
  type RichTextState,
  type RichTextTransaction,
} from './rte-state.js';

import { nodesToTokens, selectedBlocks, type RichTextCommand } from './rte-commands-marks.js';

/** Executes setBlockType. */
export function setBlockType(
  state: RichTextState,
  type: string,
  attrs?: Record<string, unknown>,
): RichTextTransaction | null {
  const t = state.schema.nodes[type];
  if (!t || !t.isTextblock) return null;
  const blocks = selectedBlocks(state);
  if (!blocks.length) return null;
  const tr = state.tr;
  const resolved = {
    ...(state.schema.defaultAttrs(type) ?? {}),
    ...(attrs ?? {}),
  };
  for (const b of [...blocks].reverse()) {
    const toks = tokensOf(tr.doc)
      .slice(b.start, b.end)
      .map((tk) =>
        tk.k === 't' && tk.marks
          ? {
              ...tk,
              marks: tk.marks.filter((m) =>
                state.schema.allowsMark(type, m.type),
              ),
            }
          : tk,
      )
      .map((tk) =>
        tk.k === 't' && tk.marks && !tk.marks.length
          ? { k: 't' as const, ch: tk.ch }
          : tk,
      );
    const open: RichTextToken = {
      k: 'o',
      type,
      ...(Object.keys(resolved).length ? { attrs: resolved } : {}),
    };
    tr.replace(b.open, b.end, [open, ...toks]);
  }
  return tr.setSelection(state.selection);
}
export const isBlockType = (
  state: RichTextState,
  type: string,
  attrs?: Record<string, unknown>,
): boolean => {
  const bs = selectedBlocks(state);
  return (
    bs.length > 0 &&
    bs.every(
      (b) =>
        b.type === type &&
        Object.entries(attrs ?? {}).every(([k, v]) => b.attrs?.[k] === v),
    )
  );
};
/** Executes toggleBlockType. */
export function toggleBlockType(
  state: RichTextState,
  type: string,
  attrs?: Record<string, unknown>,
): RichTextTransaction | null {
  return isBlockType(state, type, attrs)
    ? setBlockType(state, state.schema.defaultBlock)
    : setBlockType(state, type, attrs);
}

/** The range of sibling nodes (token range) that covers the selection, at the deepest shared container. */
export function blockRange(
  state: RichTextState,
): { start: number; end: number; depth: number } | null {
  const { from, to } = selRange(state.selection, state.doc);
  const tokens = tokensOf(state.doc);
  const a = resolvePos(state.doc, from).path;
  const b = resolvePos(state.doc, to).path;
  let k = 0;
  while (k < a.length && k < b.length && a[k]!.start === b[k]!.start) k++;
  k = Math.min(k, a.length - 1, b.length - 1);
  if (k < 0 || !a[k] || !b[k]) return null;
  return {
    start: a[k]!.start - 1,
    end: nodeEnd(tokens, b[k]!.start) + 1,
    depth: k,
  };
}
function findWrapping(
  schema: RichTextSchema,
  parent: string,
  type: string,
  child: string,
): string[] | null {
  const direct = (outer: string, inner: string): boolean =>
    !!schema.nodes[outer]?.match.matchType(inner);
  if (direct(parent, type) && direct(type, child)) return [type];
  for (const mid of schema.nodes[type]!.match.next)
    if (
      !schema.nodes[mid]!.isText &&
      direct(parent, type) &&
      direct(type, mid) &&
      direct(mid, child)
    )
      return [type, mid];
  return null;
}
/** Executes wrapIn. */
export function wrapIn(
  state: RichTextState,
  type: string,
  attrs?: Record<string, unknown>,
): RichTextTransaction | null {
  const range = blockRange(state);
  if (!range || !state.schema.nodes[type]) return null;
  const tokens = tokensOf(state.doc);
  const parent = resolvePos(state.doc, range.start).parentType;
  const first = tokens[range.start]!;
  const childType =
    first.k === 'o' || first.k === 'l' ? first.type : 'paragraph';
  const wrap = findWrapping(state.schema, parent, type, childType);
  if (!wrap) return null;
  const inner = tokens.slice(range.start, range.end);
  let body: RichTextToken[] = inner;
  const mid = wrap.slice(1);
  if (mid.length) {
    body = [];
    let i = 0;
    while (i < inner.length) {
      let depth = 0;
      let j = i;
      do {
        const k = inner[j]!.k;
        if (k === 'o') depth++;
        else if (k === 'c') depth--;
        j++;
      } while (depth > 0 && j < inner.length);
      for (const w of mid) body.push({ k: 'o', type: w });
      body.push(...inner.slice(i, j));
      for (let n = 0; n < mid.length; n++) body.push({ k: 'c' });
      i = j;
    }
  }
  const open: RichTextToken = {
    k: 'o',
    type: wrap[0]!,
    ...(attrs ? { attrs } : {}),
  };
  const tr = state.tr.replace(range.start, range.end, [
    open,
    ...body,
    { k: 'c' },
  ]);
  const { from, to } = selRange(state.selection, state.doc);
  return tr.setSelection(textSel(from + 1 + mid.length, to + 1 + mid.length));
}
function liftOnce(state: RichTextState): RichTextTransaction | null {
  const range = blockRange(state);
  if (!range || range.depth < 1) return null;
  const tokens = tokensOf(state.doc);
  const path = resolvePos(state.doc, range.start).path;
  const container = path[path.length - 1]!;
  const cs = container.start;
  const ce = nodeEnd(tokens, cs);
  const open = tokens[cs - 1]!;
  const before = tokens.slice(cs, range.start);
  const after = tokens.slice(range.end, ce);
  const out: RichTextToken[] = [];
  if (before.length) out.push(open, ...before, { k: 'c' });
  out.push(...tokens.slice(range.start, range.end));
  if (after.length) out.push(open, ...after, { k: 'c' });
  const tr = state.tr.replace(cs - 1, ce + 1, out);
  const { from, to } = selRange(state.selection, state.doc);
  const shift = before.length ? 1 : -1;
  return tr.setSelection(textSel(from + shift, to + shift));
}
/** Executes lift. */
export function lift(state: RichTextState): RichTextTransaction | null {
  const combined = state.tr;
  let current = state;
  for (let n = 0; n < 4; n++) {
    const tr = liftOnce(current);
    if (!tr) return null;
    for (const s of tr.steps) combined.step(s);
    current = createState(state.schema, tr.doc, tr.selection);
    if (state.schema.validate(tr.doc).length === 0)
      return combined.setSelection(current.selection);
  }
  return null;
}

