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

export type RichTextCommand = (
  state: RichTextState,
  ...args: never[]
) => RichTextTransaction | null;
export type RichTextMarkState = 'all' | 'some' | 'none';

export function nodesToTokens(nodes: readonly RichTextNode[]): RichTextToken[] {
  return tokensOf({ type: 'doc', content: [...nodes] });
}
/** Adds a mark to a mark list, removing excluded marks and keeping schema order. */
export function addMarkTo(
  schema: RichTextSchema,
  marks: readonly RichTextMark[] | undefined,
  mark: RichTextMark,
): RichTextMark[] {
  const type = schema.marks[mark.type];
  if (!type) return [...(marks ?? [])];
  const kept = (marks ?? []).filter(
    (m) =>
      m.type !== mark.type &&
      !type.excludes.includes(m.type) &&
      !schema.marks[m.type]?.excludes.includes(mark.type),
  );
  kept.push(mark);
  return kept.sort(
    (a, b) =>
      (schema.marks[a.type]?.rank ?? 0) - (schema.marks[b.type]?.rank ?? 0),
  );
}
export const removeMarkFrom = (
  marks: readonly RichTextMark[] | undefined,
  name: string,
  attrs?: Record<string, unknown>,
): RichTextMark[] =>
  (marks ?? []).filter(
    (m) =>
      m.type !== name ||
      (attrs !== undefined && !sameMark(m, { type: name, attrs })),
  );

/** The marks that typed text at `pos` would receive. */
export function marksAt(
  schema: RichTextSchema,
  doc: RichTextNode,
  pos: number,
): RichTextMark[] {
  const tokens = tokensOf(doc);
  const before = tokens[pos - 1];
  const after = tokens[pos];
  const textMarks = (t: RichTextToken | undefined): RichTextMark[] | null =>
    t && t.k === 't' ? (t.marks ?? []) : null;
  const b = textMarks(before);
  const a = textMarks(after);
  if (b)
    return b.filter(
      (m) =>
        schema.marks[m.type]?.spec.inclusive !== false ||
        a?.some((x) => sameMark(x, m)),
    );
  return a ? [...a] : [];
}
export function activeMarks(state: RichTextState): RichTextMark[] {
  const { from, to } = selRange(state.selection, state.doc);
  return (
    state.storedMarks ??
    (from === to
      ? marksAt(state.schema, state.doc, from)
      : marksAt(state.schema, state.doc, from + 1 > to ? from : from + 1))
  );
}
/** The distinct values of a mark attribute under the selection, and whether some text lacks it. */
export function markValues(
  state: RichTextState,
  name: string,
  attr: string,
): { values: string[]; uncovered: boolean } {
  const { from, to } = selRange(state.selection, state.doc);
  const values = new Set<string>();
  let uncovered = false;
  const take = (marks: readonly RichTextMark[] | undefined): void => {
    const m = marks?.find((x) => x.type === name);
    if (!m) uncovered = true;
    else values.add(attrStr(m.attrs?.[attr]));
  };
  if (from === to) take(activeMarks(state));
  else {
    const tokens = tokensOf(state.doc);
    for (let i = from; i < to; i++) {
      const t = tokens[i]!;
      if (t.k === 't') take(t.marks);
    }
  }
  return { values: [...values], uncovered };
}
export function isMarkActive(
  state: RichTextState,
  name: string,
): RichTextMarkState {
  const { from, to } = selRange(state.selection, state.doc);
  if (from === to)
    return activeMarks(state).some((m) => m.type === name) ? 'all' : 'none';
  const tokens = tokensOf(state.doc);
  let withMark = 0;
  let total = 0;
  for (let i = from; i < to; i++) {
    const t = tokens[i]!;
    if (t.k !== 't') continue;
    total++;
    if (t.marks?.some((m) => m.type === name)) withMark++;
  }
  return total === 0
    ? 'none'
    : withMark === total
      ? 'all'
      : withMark === 0
        ? 'none'
        : 'some';
}

function mapRangeMarks(
  state: RichTextState,
  from: number,
  to: number,
  edit: (marks: RichTextMark[] | undefined, parent: string) => RichTextMark[],
): RichTextTransaction | null {
  const tokens = tokensOf(state.doc);
  const path = resolvePos(state.doc, from).path.map((p) => p.type);
  const out: RichTextToken[] = [];
  let changed = false;
  for (let i = from; i < to; i++) {
    const t = tokens[i]!;
    if (t.k === 'o') path.push(t.type);
    else if (t.k === 'c') path.pop();
    if (t.k === 't' || (t.k === 'l' && state.schema.nodes[t.type]?.isInline)) {
      const next = edit(t.marks, path[path.length - 1] ?? state.doc.type);
      const same =
        next.length === (t.marks?.length ?? 0) &&
        next.every((m, k) => sameMark(m, (t.marks ?? [])[k]!));
      if (!same) changed = true;
      const nt: RichTextToken = { ...t };
      if (next.length) nt.marks = next;
      else delete nt.marks;
      out.push(nt);
    } else out.push(t);
  }
  if (!changed) return null;
  return state.tr.replace(from, to, out, true).setMeta('formatting', true);
}
export function addMark(
  state: RichTextState,
  name: string,
  attrs?: Record<string, unknown>,
  range?: { from: number; to: number },
): RichTextTransaction | null {
  const { from, to } = range ?? selRange(state.selection, state.doc);
  if (from === to)
    return state.tr.setStoredMarks(
      addMarkTo(state.schema, activeMarks(state), {
        type: name,
        ...(attrs ? { attrs } : {}),
      }),
    );
  return mapRangeMarks(state, from, to, (marks, parent) =>
    state.schema.allowsMark(parent, name)
      ? addMarkTo(state.schema, marks, {
          type: name,
          ...(attrs ? { attrs } : {}),
        })
      : (marks ?? []),
  );
}
export function removeMark(
  state: RichTextState,
  name: string,
  range?: { from: number; to: number },
): RichTextTransaction | null {
  const { from, to } = range ?? selRange(state.selection, state.doc);
  if (from === to)
    return state.tr.setStoredMarks(removeMarkFrom(activeMarks(state), name));
  return mapRangeMarks(state, from, to, (marks) => removeMarkFrom(marks, name));
}
/** The mark under the selection that one-way forbids `name`, or null when it can be applied. */
export function blockingMark(
  state: RichTextState,
  name: string,
): string | null {
  for (const [other, type] of Object.entries(state.schema.marks))
    if (
      other !== name &&
      type.excludes.includes(name) &&
      !state.schema.marks[name]?.excludes.includes(other) &&
      isMarkActive(state, other) === 'all'
    )
      return other;
  return null;
}
export function toggleMark(
  state: RichTextState,
  name: string,
  attrs?: Record<string, unknown>,
): RichTextTransaction | null {
  if (!state.schema.hasMark(name)) return null;
  const active = isMarkActive(state, name);
  if (active !== 'all' && blockingMark(state, name)) return null;
  const { from, to } = selRange(state.selection, state.doc);
  if (
    from !== to &&
    !textblocks(state.doc, state.schema).some(
      (b) =>
        b.start <= to && b.end >= from && state.schema.allowsMark(b.type, name),
    )
  )
    return null;
  return active === 'all'
    ? removeMark(state, name)
    : addMark(state, name, attrs);
}

/** The blocks touched by the selection. */
function selectedBlocks(state: RichTextState) {
  const { from, to } = selRange(state.selection, state.doc);
  return textblocks(state.doc, state.schema).filter(
    (b) =>
      b.start <= to &&
      b.end >= from &&
      (from !== to || (b.start <= from && b.end >= from)),
  );
}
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

export function deleteSelection(
  state: RichTextState,
): RichTextTransaction | null {
  const { from, to } = selRange(state.selection, state.doc);
  if (from === to) return null;
  const tr = state.tr.delete(from, to);
  return tr.setSelection(textSel(tr.mapPos(from, -1)));
}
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
  if (blocks.length === 1 && (firstIsText || options.asInline)) {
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
export function selectNode(
  state: RichTextState,
  pos: number,
): RichTextTransaction | null {
  const t = tokensOf(state.doc)[pos];
  if (!t || (t.k !== 'o' && t.k !== 'l')) return null;
  return state.tr.setSelection({ type: 'node', from: pos });
}
export function selectAll(state: RichTextState): RichTextTransaction {
  return state.tr.setSelection({ type: 'all' });
}

export function splitBlock(state: RichTextState): RichTextTransaction | null {
  if (state.selection.type === 'gap') return null;
  const { from, to } = selRange(state.selection, state.doc);
  const info = resolvePos(state.doc, from);
  const block = textblocks(state.doc, state.schema).find(
    (b) => b.start <= from && b.end >= from,
  );
  if (!block) return null;
  const tokens = tokensOf(state.doc);
  const spec = state.schema.nodes[block.type]!.spec;
  const atEnd = to === block.end;
  const nextType = atEnd && spec.next ? spec.next : block.type;
  const nextAttrs =
    nextType === block.type
      ? block.attrs
      : (state.schema.defaultAttrs(nextType) ?? undefined);
  const parentType = info.path[info.path.length - 2]?.type;
  const inItem =
    parentType === 'list_item' &&
    tokens[info.path[info.path.length - 1]!.start - 2] !== undefined &&
    info.path[info.path.length - 2]!.start ===
      info.path[info.path.length - 1]!.start - 1;
  const closes: RichTextToken[] = [{ k: 'c' }];
  const opens: RichTextToken[] = [
    { k: 'o', type: nextType, ...(nextAttrs ? { attrs: nextAttrs } : {}) },
  ];
  if (inItem) {
    closes.push({ k: 'c' });
    const li = info.path[info.path.length - 2]!;
    opens.unshift({
      k: 'o',
      type: li.type,
      ...(li.attrs ? { attrs: li.attrs } : {}),
    });
  }
  const tr = state.tr.replace(from, to, [...closes, ...opens]);
  return tr.setSelection(textSel(from + closes.length + opens.length));
}
function prevBlockEnd(
  state: RichTextState,
  open: number,
): { kind: 'text' | 'leaf' | 'container' | 'none'; at: number } {
  const tokens = tokensOf(state.doc);
  const p = tokens[open - 1];
  if (!p || p.k === 'o') return { kind: 'none', at: open };
  if (p.k === 'l') return { kind: 'leaf', at: open - 1 };
  // p is a close token: find what it closes
  let depth = 0;
  for (let i = open - 1; i >= 0; i--) {
    const t = tokens[i]!;
    if (t.k === 'c') depth++;
    else if (t.k === 'o' && --depth === 0)
      return {
        kind: state.schema.nodes[t.type]?.isTextblock ? 'text' : 'container',
        at: i,
      };
  }
  return { kind: 'none', at: open };
}
export function joinBackward(state: RichTextState): RichTextTransaction | null {
  const { from, to } = selRange(state.selection, state.doc);
  if (from !== to) return null;
  const block = textblocks(state.doc, state.schema).find(
    (b) => b.start === from,
  );
  if (!block) return null;
  const tokens = tokensOf(state.doc);
  const prev = prevBlockEnd(state, block.open);
  if (prev.kind === 'text') {
    const tr = state.tr.replace(block.open - 1, block.open + 1, []);
    return tr.setSelection(textSel(block.open - 1));
  }
  if (prev.kind === 'leaf') {
    const tr = state.tr.replace(prev.at, prev.at + 1, []);
    return tr.setSelection(textSel(prev.at));
  }
  if (prev.kind === 'container') {
    let i = block.open - 1;
    while (tokens[i - 1]?.k === 'c') i--;
    const closers = tokens.slice(i, block.open);
    const content = tokens.slice(block.start, block.end);
    const tr = state.tr.replace(i, block.end + 1, [...content, ...closers]);
    return tr.setSelection(textSel(i));
  }
  const path = resolvePos(state.doc, from).path;
  if (path.length > 1) return lift(state);
  return null;
}
export function joinForward(state: RichTextState): RichTextTransaction | null {
  const { from, to } = selRange(state.selection, state.doc);
  if (from !== to) return null;
  const block = textblocks(state.doc, state.schema).find((b) => b.end === from);
  if (!block) return null;
  const tokens = tokensOf(state.doc);
  const n = tokens[block.end + 1];
  if (n?.k === 'o' && state.schema.nodes[n.type]?.isTextblock)
    return state.tr
      .replace(block.end, block.end + 2, [])
      .setSelection(textSel(from));
  if (n?.k === 'l')
    return state.tr
      .replace(block.end + 1, block.end + 2, [])
      .setSelection(textSel(from));
  return null;
}
/** Backspace or Delete: removes a range, an atom, a character or joins blocks. */
export function deleteDirection(
  state: RichTextState,
  dir: -1 | 1,
  atomSelectFirst = false,
): RichTextTransaction | null {
  if (state.selection.type === 'node') {
    const { from, to } = selRange(state.selection, state.doc);
    const tr = state.tr.delete(from, to);
    return tr.setSelection(textSel(tr.mapPos(from, -1)));
  }
  const del = deleteSelection(state);
  if (del) return del;
  const { from } = selRange(state.selection, state.doc);
  const tokens = tokensOf(state.doc);
  if (dir < 0) {
    const t = tokens[from - 1];
    if (t?.k === 'l') {
      if (atomSelectFirst)
        return state.tr.setSelection({ type: 'node', from: from - 1 });
      return state.tr.delete(from - 1, from).setSelection(textSel(from - 1));
    }
    if (t?.k === 't') {
      const two =
        t.ch >= '\udc00' && t.ch <= '\udfff' && tokens[from - 2]?.k === 't';
      const n = two ? 2 : 1;
      return state.tr.delete(from - n, from).setSelection(textSel(from - n));
    }
    return joinBackward(state);
  }
  const t = tokens[from];
  if (t?.k === 'l')
    return state.tr.delete(from, from + 1).setSelection(textSel(from));
  if (t?.k === 't') {
    const n = t.ch >= '\ud800' && t.ch <= '\udbff' ? 2 : 1;
    return state.tr.delete(from, from + n).setSelection(textSel(from));
  }
  return joinForward(state);
}

export interface RichTextCommandResult {
  ok: boolean;
  tr: RichTextTransaction | null;
}
export type RichTextCommandMap = Record<
  string,
  (state: RichTextState, ...args: never[]) => RichTextTransaction | null
>;
/** Removes every mark except the preserved ones, as one transaction; a caret resets the stored marks. */
export function clearFormatting(
  state: RichTextState,
  preserve: readonly string[] = [],
  range?: { from: number; to: number },
): RichTextTransaction | null {
  const keep = (marks: readonly RichTextMark[] | undefined): RichTextMark[] =>
    (marks ?? []).filter((m) => preserve.includes(m.type));
  const { from, to } = range ?? selRange(state.selection, state.doc);
  if (from === to) return state.tr.setStoredMarks(keep(activeMarks(state)));
  return mapRangeMarks(state, from, to, (marks) => keep(marks));
}
/** Moves the font size of every text run one preset up or down, each from its own size. */
export function stepFontSize(
  state: RichTextState,
  dir: 1 | -1,
  config: RichTextSizeConfig,
): RichTextTransaction | null {
  if (!state.schema.hasMark('fontSize')) return null;
  const stepMarks = (
    marks: readonly RichTextMark[] | undefined,
  ): RichTextMark[] => {
    const own = marks?.find((m) => m.type === 'fontSize');
    const current =
      parseSize(attrStr(own?.attrs?.['size']), config.unit) ?? config.base;
    const next = stepSize(current, dir, config);
    if (next === null) return [...(marks ?? [])];
    return addMarkTo(state.schema, marks, {
      type: 'fontSize',
      attrs: { size: `${next}${config.unit}` },
    });
  };
  const { from, to } = selRange(state.selection, state.doc);
  if (from === to)
    return state.tr.setStoredMarks(stepMarks(activeMarks(state)));
  return mapRangeMarks(state, from, to, (marks, parent) =>
    state.schema.allowsMark(parent, 'fontSize')
      ? stepMarks(marks)
      : (marks ?? []),
  );
}
export const richTextCommands: RichTextCommandMap = {
  clearFormatting,
  stepFontSize,
  toggleMark,
  setMark: addMark,
  unsetMark: removeMark,
  addMark,
  removeMark,
  setBlockType,
  toggleBlockType,
  wrapIn,
  lift,
  splitBlock,
  joinBackward,
  joinForward,
  deleteSelection,
  insertText,
  insertContent,
  insertFragment,
  updateAttributes,
  selectNode,
  selectAll: (s) => selectAll(s),
  deleteBackward: (s, atomSelectFirst?: boolean) =>
    deleteDirection(s, -1, !!atomSelectFirst),
  deleteForward: (s) => deleteDirection(s, 1),
};
/** Runs a command and rejects results that would break the schema. */
export function runCommand(
  state: RichTextState,
  commands: RichTextCommandMap,
  name: string,
  args: unknown[] = [],
): RichTextCommandResult {
  const cmd = commands[name];
  if (!cmd) return { ok: false, tr: null };
  const tr = cmd(state, ...(args as never[]));
  if (!tr || tr.failed) return { ok: false, tr: null };
  if (tr.docChanged && state.schema.validate(tr.doc).length)
    return { ok: false, tr: null };
  return { ok: true, tr };
}
