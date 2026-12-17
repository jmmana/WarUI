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

import { activeMarks, nodesToTokens, type RichTextCommand } from './rte-commands-marks.js';
import type { RichTextBlockInfo } from './rte-doc.js';

/** Executes deleteSelection. */
export function deleteSelection(
  state: RichTextState,
): RichTextTransaction | null {
  const { from, to } = selRange(state.selection, state.doc);
  if (from === to) return null;
  const tr = state.tr.delete(from, to);
  return tr.setSelection(textSel(tr.mapPos(from, -1)));
}
/** Executes insertText. */
export function insertText(
  state: RichTextState,
  text: string,
  marks?: readonly RichTextMark[],
): RichTextTransaction | null {
  if (!text) return null;
  const { from, to } = selRange(state.selection, state.doc);
  if (state.selection.type === 'gap') {
    const host = resolvePos(state.doc, from).parentType;
    const block = state.schema.defaultBlock;
    if (!state.schema.nodes[host]?.match.matchType(block)) return null;
    const created = nodesToTokens([
      { type: block, content: [{ type: 'text', text }] },
    ]);
    return state.tr
      .replace(from, from, created)
      .setSelection(textSel(from + 1 + text.length));
  }
  const parent = resolvePos(state.doc, from).parentType;
  if (!state.schema.nodes[parent]?.isTextblock) return null;
  const m = (marks ?? activeMarks(state)).filter((x) =>
    state.schema.allowsMark(parent, x.type),
  );
  const tr = state.tr.insertText(from, to, text, m);
  return tr
    .setSelection(textSel(from + text.length))
    .setStoredMarks(state.storedMarks);
}
/** Inserts nodes at the selection (inline nodes into text, blocks after the current block). */
export function insertContent(
  state: RichTextState,
  nodes: RichTextNode | readonly RichTextNode[],
): RichTextTransaction | null {
  const list = Array.isArray(nodes)
    ? (nodes as RichTextNode[])
    : [nodes as RichTextNode];
  const { from, to } = selRange(state.selection, state.doc);
  const toks = nodesToTokens(list);
  const inline = list.every((n) => state.schema.nodes[n.type]?.isInline);
  const parent = resolvePos(state.doc, from);
  const tr = state.tr;
  if (inline) {
    if (!state.schema.nodes[parent.parentType]?.isTextblock) return null;
    tr.replace(from, to, toks);
    return tr.setSelection(textSel(from + toks.length));
  }
  if (state.selection.type === 'node') {
    tr.replace(from, to, toks);
    return tr.setSelection(textSel(from + toks.length));
  }
  const block = textblocks(state.doc, state.schema).find(
    (b) => b.start <= from && b.end >= from,
  );
  if (block && block.start === block.end) {
    tr.replace(block.open, block.end + 1, toks);
    return tr.setSelection(textSel(block.open + toks.length));
  }
  const at = block ? block.end + 1 : from;
  tr.replace(at, block ? at : to, toks);
  return tr.setSelection({ type: 'gap', pos: at + toks.length });
}
/** Inserts a fragment of blocks (pasted content) at the selection as one step. */
/** Inserts a single textblock or inline node into the active host block, filtering disallowed marks. */
function insertSingleBlockFragment(state: RichTextState, tr: RichTextTransaction, first: RichTextNode, host: RichTextBlockInfo, from: number, to: number): RichTextTransaction {
    const toks = tokensOf({ type: 'doc', content: first.content ?? [] }).filter(
      (t) => !(t.k === 't' && t.marks && 0),
    );
    const clean = toks
      .map((t) =>
        t.k === 't' && t.marks
          ? {
              ...t,
              marks: t.marks.filter((m) =>
                state.schema.allowsMark(host.type, m.type),
              ),
            }
          : t,
      )
      .map((t) =>
        t.k === 't' && t.marks && !t.marks.length
          ? { k: 't' as const, ch: t.ch }
          : t,
      );
    tr.replace(from, to, clean);
    return tr.setSelection(textSel(from + clean.length));
}

/** Splices a multi-block fragment across the current host block boundaries. */
function insertMultiBlockFragment(state: RichTextState, tr: RichTextTransaction, blocks: readonly RichTextNode[], first: RichTextNode, firstIsText: boolean, openHost: RichTextToken, from: number, to: number): RichTextTransaction {
  const parts: RichTextToken[] = [];
  const innerOf = (n: RichTextNode): RichTextToken[] =>
    tokensOf({ type: 'doc', content: n.content ?? [] });
  const lastNode = blocks[blocks.length - 1]!;
  const lastIsText = !!state.schema.nodes[lastNode.type]?.isTextblock;
  const head = firstIsText ? innerOf(first) : [];
  const middle = blocks.slice(
    firstIsText ? 1 : 0,
    lastIsText ? blocks.length - 1 : blocks.length,
  );
  parts.push(...head, { k: 'c' }, ...nodesToTokens(middle));
  let tail = 0;
  if (lastIsText) {
    const open: RichTextToken = {
      k: 'o',
      type: lastNode.type,
      ...(lastNode.attrs ? { attrs: lastNode.attrs } : {}),
    };
    const inner = innerOf(lastNode);
    parts.push(open, ...inner);
    tail = inner.length;
  } else parts.push(openHost);
  tr.replace(from, to, parts);
  return tr.setSelection(
    textSel(
      from +
        parts.length -
        (lastIsText ? tail : 0) +
        (lastIsText ? tail : 0) -
        (lastIsText ? 0 : 0),
    ),
  );
}

/** Executes insertFragment. */
export function insertFragment(
  state: RichTextState,
  blocks: readonly RichTextNode[],
  options: { asInline?: boolean } = {},
): RichTextTransaction | null {
  if (!blocks.length) return null;
  let tr = state.tr;
  const { from, to } = selRange(state.selection, state.doc);
  const host = textblocks(state.doc, state.schema).find(
    (b) => b.start <= from && b.end >= from,
  );
  if (state.selection.type === 'gap' || !host) {
    const toks = nodesToTokens(blocks);
    tr = tr.replace(from, to, toks);
    return tr.setSelection({ type: 'gap', pos: from + toks.length });
  }
  const first = blocks[0]!;
  const firstIsText = state.schema.nodes[first.type]?.isTextblock;
  if (blocks.length === 1 && (firstIsText || options.asInline)) return insertSingleBlockFragment(state, tr, first, host, from, to);
  const openHost: RichTextToken = {
    k: 'o',
    type: host.type,
    ...(host.attrs ? { attrs: host.attrs } : {}),
  };
  if (host.start === host.end) {
    const toks = nodesToTokens(blocks);
    tr.replace(host.open, host.end + 1, toks);
    return tr.setSelection(textSel(host.open + toks.length - 1));
  }
  return insertMultiBlockFragment(state, tr, blocks, first, !!firstIsText, openHost, from, to);
}
/** Executes updateAttributes. */
export function updateAttributes(
  state: RichTextState,
  pos: number,
  attrs: Record<string, unknown>,
): RichTextTransaction | null {
  const t = tokensOf(state.doc)[pos];
  if (!t || (t.k !== 'o' && t.k !== 'l')) return null;
  const next = { ...t, attrs: { ...(t.attrs ?? {}), ...attrs } };
  return state.tr.replace(pos, pos + 1, [next], true);
}
/** Executes selectNode. */
export function selectNode(
  state: RichTextState,
  pos: number,
): RichTextTransaction | null {
  const t = tokensOf(state.doc)[pos];
  if (!t || (t.k !== 'o' && t.k !== 'l')) return null;
  return state.tr.setSelection({ type: 'node', from: pos });
}
/** Executes selectAll. */
export function selectAll(state: RichTextState): RichTextTransaction {
  return state.tr.setSelection({ type: 'all' });
}

