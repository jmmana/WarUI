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

import { RichTextMapping, RichTextStep, type RichTextMapResult, type RichTextStepResult } from './rte-steps.js';
import { isTextPos, nearestTextPos, selRange, textSel, validSelection, type RichTextSelection } from './rte-selection.js';

export type RichTextOrigin =
  | (string & Record<never, never>)
  | 'user'
  | 'api'
  | 'external'
  | 'history'
  | 'paste'
  | 'drop'
  | 'normalize';

/** A set of steps applied to a document, plus selection, stored marks and metadata. */
export class RichTextTransaction {
  readonly steps: RichTextStep[] = [];
  readonly removed: RichTextToken[][] = [];
  readonly mapping = new RichTextMapping();
  readonly meta = new Map<string, unknown>();
  doc: RichTextNode;
  selection: RichTextSelection | undefined;
  storedMarks: RichTextMark[] | null | undefined;
  failed: string | undefined;
  readonly time = Date.now();
  constructor(
    readonly before: RichTextState,
    now?: number,
  ) {
    this.doc = before.doc;
    if (now !== undefined) (this as { time: number }).time = now;
  }
  get docChanged(): boolean {
    return this.steps.some(
      (s) => !s.same || s.tokens.length > 0 || s.to > s.from,
    );
  }
  get selectionSet(): boolean {
    return this.selection !== undefined;
  }
  setMeta(key: string, value: unknown): this {
    this.meta.set(key, value);
    return this;
  }
  getMeta<T = unknown>(key: string): T | undefined {
    return this.meta.get(key) as T | undefined;
  }
  /** Applies a step; a failing step marks the transaction failed without throwing. */
  step(step: RichTextStep): boolean {
    if (this.failed) return false;
    const r = step.apply(this.doc);
    if ('error' in r) {
      this.failed = r.error;
      return false;
    }
    this.doc = r.doc;
    this.steps.push(step);
    this.removed.push(r.removed);
    this.mapping.maps.push(step.map);
    return true;
  }
  replace(
    from: number,
    to: number,
    tokens: readonly RichTextToken[],
    same = false,
  ): this {
    this.step(new RichTextStep(from, to, tokens, same));
    return this;
  }
  delete(from: number, to: number): this {
    return this.replace(from, to, []);
  }
  insertText(
    from: number,
    to: number,
    text: string,
    marks?: readonly RichTextMark[],
  ): this {
    const toks: RichTextToken[] = [];
    for (const ch of text)
      for (let i = 0; i < ch.length; i++)
        toks.push({
          k: 't',
          ch: ch[i]!,
          ...(marks?.length ? { marks: [...marks] } : {}),
        });
    return this.replace(from, to, toks);
  }
  setSelection(sel: RichTextSelection): this {
    this.selection = sel;
    return this;
  }
  setStoredMarks(marks: RichTextMark[] | null): this {
    this.storedMarks = marks;
    return this;
  }
  /** Maps a position from the start of this transaction to its current doc. */
  mapPos(pos: number, assoc = 1): number {
    return this.mapping.map(pos, assoc);
  }
  /** Inverse steps in undo order. */
  inverted(): RichTextStep[] {
    return this.steps.map((s, i) => s.invert(this.removed[i]!)).reverse();
  }
  /** Ranges (in the final document) changed by the steps. */
  changedRanges(): { from: number; to: number }[] {
    const ranges: { from: number; to: number }[] = [];
    this.steps.forEach((s, i) => {
      if (
        s.same &&
        s.tokens.length === s.to - s.from &&
        s.tokens.every(
          (t, k) => stableStringify(t) === stableStringify(this.removed[i]![k]),
        )
      )
        return;
      const later = this.mapping.slice(i + 1);
      const from = later.map(s.from, -1);
      const to = later.map(s.from + s.tokens.length, 1);
      ranges.push({ from, to: Math.max(from, to) });
    });
    return mergeRanges(ranges);
  }
}
/** Executes mergeRanges. */
export function mergeRanges(
  r: { from: number; to: number }[],
): { from: number; to: number }[] {
  const sorted = [...r].sort((a, b) => a.from - b.from);
  const out: { from: number; to: number }[] = [];
  for (const x of sorted) {
    const last = out[out.length - 1];
    if (last && x.from <= last.to) last.to = Math.max(last.to, x.to);
    else out.push({ ...x });
  }
  return out;
}

export interface RichTextState {
  readonly schema: RichTextSchema;
  readonly doc: RichTextNode;
  readonly selection: RichTextSelection;
  readonly storedMarks: RichTextMark[] | null;
  readonly tr: RichTextTransaction;
}
/** Executes createState. */
export function createState(
  schema: RichTextSchema,
  doc: RichTextNode,
  selection?: RichTextSelection,
  storedMarks: RichTextMark[] | null = null,
): RichTextState {
  const state: RichTextState = {
    schema,
    doc,
    selection: validSelection(
      doc,
      schema,
      selection ?? textSel(nearestTextPos(doc, schema, 0) ?? 0),
    ),
    storedMarks,
    get tr() {
      return new RichTextTransaction(state);
    },
  };
  return state;
}
/** Applies a transaction to a state, returning the next state. */
export function applyTransaction(
  state: RichTextState,
  tr: RichTextTransaction,
): RichTextState {
  let selection = tr.selection ?? mapSelection(state.selection, tr.mapping);
  selection = validSelection(tr.doc, state.schema, selection);
  const storedMarks =
    tr.storedMarks !== undefined
      ? tr.storedMarks
      : tr.docChanged || tr.selection
        ? null
        : state.storedMarks;
  return createState(state.schema, tr.doc, selection, storedMarks);
}
/** Executes mapSelection. */
export function mapSelection(
  sel: RichTextSelection,
  mapping: RichTextMapping,
): RichTextSelection {
  switch (sel.type) {
    case 'text': {
      const a = sel['anchor'] as number;
      const h = sel['head'] as number;
      return textSel(
        mapping.map(a, a <= h ? -1 : 1),
        mapping.map(h, h < a ? -1 : 1),
      );
    }
    case 'node': {
      const r = mapping.mapResult(sel['from'] as number, 1);
      return r.deleted
        ? { type: 'gap', pos: r.pos }
        : { type: 'node', from: r.pos };
    }
    case 'gap':
      return { type: 'gap', pos: mapping.map(sel['pos'] as number, 1) };
    default:
      return sel;
  }
}
export { textblocks };
