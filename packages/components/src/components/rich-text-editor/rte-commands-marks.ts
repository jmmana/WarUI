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

/** Executes nodesToTokens. */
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
/** Executes activeMarks. */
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
/** Executes isMarkActive. */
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

/** Executes mapRangeMarks. */
export function mapRangeMarks(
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
/** Executes addMark. */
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
/** Executes removeMark. */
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
/** Executes toggleMark. */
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
export function selectedBlocks(state: RichTextState) {
  const { from, to } = selRange(state.selection, state.doc);
  return textblocks(state.doc, state.schema).filter(
    (b) =>
      b.start <= to &&
      b.end >= from &&
      (from !== to || (b.start <= from && b.end >= from)),
  );
}
