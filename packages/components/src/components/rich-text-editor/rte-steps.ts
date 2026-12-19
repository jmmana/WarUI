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

