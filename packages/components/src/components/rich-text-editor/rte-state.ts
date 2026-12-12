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

export interface RichTextStepJSON {
  stepType: 'replace';
  from: number;
  to: number;
  tokens: RichTextToken[];
  same?: boolean;
}
export interface RichTextMapResult {
  pos: number;
  deleted: boolean;
}
interface StepMap {
  from: number;
  oldSize: number;
  newSize: number;
  same: boolean;
}

/** An ordered list of replaced ranges that maps positions between document versions. */
export class RichTextMapping {
  readonly maps: StepMap[];
  constructor(maps: StepMap[] = []) {
    this.maps = maps;
  }
  get length(): number {
    return this.maps.length;
  }
  append(other: RichTextMapping): void {
    this.maps.push(...other.maps);
  }
  mapResult(pos: number, assoc = 1): RichTextMapResult {
    let deleted = false;
    for (const m of this.maps) {
      if (m.same) continue;
      const end = m.from + m.oldSize;
      if (pos < m.from) continue;
      if (pos > end) {
        pos += m.newSize - m.oldSize;
        continue;
      }
      const side = !m.oldSize
        ? assoc
        : pos === m.from
          ? -1
          : pos === end
            ? 1
            : assoc;
      if (m.oldSize && pos > m.from && pos < end) deleted = true;
      pos = m.from + (side < 0 ? 0 : m.newSize);
    }
    return { pos, deleted };
  }
  map(pos: number, assoc = 1): number {
    return this.mapResult(pos, assoc).pos;
  }
  slice(from: number, to = this.maps.length): RichTextMapping {
    return new RichTextMapping(this.maps.slice(from, to));
  }
}

export interface RichTextStepResult {
  doc: RichTextNode;
  removed: RichTextToken[];
}
/** The one document change: replace the tokens in [from, to) by new tokens. */
export class RichTextStep {
  constructor(
    readonly from: number,
    readonly to: number,
    readonly tokens: readonly RichTextToken[],
    readonly same = false,
  ) {}
  apply(doc: RichTextNode): RichTextStepResult | { error: string } {
    const old = tokensOf(doc);
    if (this.from < 0 || this.to > old.length || this.from > this.to)
      return {
        error: `Step range ${this.from}-${this.to} is outside the document (${old.length})`,
      };
    const next = [
      ...old.slice(0, this.from),
      ...this.tokens,
      ...old.slice(this.to),
    ];
    return {
      doc: buildDoc(next, doc.type),
      removed: old.slice(this.from, this.to),
    };
  }
  invert(removed: readonly RichTextToken[]): RichTextStep {
    return new RichTextStep(
      this.from,
      this.from + this.tokens.length,
      removed,
      this.same,
    );
  }
  get map(): StepMap {
    return {
      from: this.from,
      oldSize: this.to - this.from,
      newSize: this.tokens.length,
      same: this.same,
    };
  }
  /** The step expressed after other changes, or null when its range was deleted. */
  mapThrough(mapping: RichTextMapping, assoc = 1): RichTextStep | null {
    const insertion = this.from === this.to;
    const a = mapping.mapResult(this.from, insertion ? assoc : 1);
    const b = insertion ? a : mapping.mapResult(this.to, -1);
    if (this.to > this.from && a.deleted && b.deleted && a.pos >= b.pos)
      return null;
    return new RichTextStep(
      a.pos,
      Math.max(a.pos, b.pos),
      this.tokens,
      this.same,
    );
  }
  toJSON(): RichTextStepJSON {
    return {
      stepType: 'replace',
      from: this.from,
      to: this.to,
      tokens: [...this.tokens],
      ...(this.same ? { same: true } : {}),
    };
  }
  static fromJSON(json: RichTextStepJSON): RichTextStep {
    if (json?.stepType !== 'replace') throw new Error('Unknown step type');
    return new RichTextStep(
      json.from,
      json.to,
      json.tokens,
      json.same ?? false,
    );
  }
}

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

export type RichTextOrigin =
  | 'user'
  | 'api'
  | 'external'
  | 'history'
  | 'paste'
  | 'drop'
  | 'normalize'
  | string;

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
  let selection =
    tr.selection ?? mapSelection(state.selection, tr.mapping, tr.doc);
  selection = validSelection(tr.doc, state.schema, selection);
  const storedMarks =
    tr.storedMarks !== undefined
      ? tr.storedMarks
      : tr.docChanged || tr.selection
        ? null
        : state.storedMarks;
  return createState(state.schema, tr.doc, selection, storedMarks);
}
export function mapSelection(
  sel: RichTextSelection,
  mapping: RichTextMapping,
  doc: RichTextNode,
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
