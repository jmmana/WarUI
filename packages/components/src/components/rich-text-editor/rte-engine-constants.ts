import { stableStringify, tokensOf, type RichTextNormalizationReport, type RichTextToken } from './rte-doc.js';
import type { RichTextNode, RichTextSchema } from './rte-schema.js';
import { RichTextMapping, RichTextStep } from './rte-state.js';

export class RichTextLoadError extends Error {
  constructor(
    message: string,
    readonly report: RichTextNormalizationReport,
  ) {
    super(message);
    this.name = 'RichTextLoadError';
  }
}

/** Builds a document from a string, node list, doc node or a versioned envelope. */
export function parseContent(
  value: unknown,
  schema: RichTextSchema,
): RichTextNode {
  if (value === undefined || value === null || value === '')
    return (
      schema.createDefault(schema.top) ?? { type: schema.top, content: [] }
    );
  if (typeof value === 'string') {
    const doc: RichTextNode = {
      type: schema.top,
      content: value.split(/\r?\n/).map((line) => ({
        type: schema.defaultBlock,
        content: line ? [{ type: 'text', text: line }] : [],
      })),
    };
    return doc;
  }
  if (Array.isArray(value))
    return value.length
      ? { type: schema.top, content: value as RichTextNode[] }
      : (schema.createDefault(schema.top) ?? { type: schema.top, content: [] });
  const obj = value as Record<string, unknown>;
  if (obj['format'] === 'warui-richtext' && obj['doc'])
    return obj['doc'] as RichTextNode;
  if (obj['type'] === schema.top || obj['type'] === 'doc')
    return { ...(obj as unknown as RichTextNode), type: schema.top };
  return { type: schema.top, content: [obj as unknown as RichTextNode] };
}

/** The smallest single replace step that turns `a` into `b`. */
export function diffStep(
  a: RichTextNode,
  b: RichTextNode,
): RichTextStep | null {
  const x = tokensOf(a);
  const y = tokensOf(b);
  const key = (t: RichTextToken): string => stableStringify(t);
  let start = 0;
  while (
    start < x.length &&
    start < y.length &&
    key(x[start]!) === key(y[start]!)
  )
    start++;
  let ex = x.length;
  let ey = y.length;
  while (ex > start && ey > start && key(x[ex - 1]!) === key(y[ey - 1]!)) {
    ex--;
    ey--;
  }
  if (ex === start && ey === start) return null;
  return new RichTextStep(start, ex, y.slice(start, ey));
}

/**
 * Transforms a sequence of steps over another sequence made on the same base document.
 * `assoc` decides where inserts at the same position land (1: after `over`).
 */
export function rebaseSteps(
  steps: readonly RichTextStep[],
  over: readonly RichTextStep[],
  assoc = 1,
): RichTextStep[] {
  let o = [...over];
  const out: RichTextStep[] = [];
  for (const s of steps) {
    const moved = s.mapThrough(new RichTextMapping(o.map((x) => x.map)), assoc);
    const sm = new RichTextMapping([s.map]);
    o = o
      .map((x) => x.mapThrough(sm, -assoc))
      .filter((x): x is RichTextStep => x !== null);
    if (moved) out.push(moved);
  }
  return out;
}

export class RichTextTrackedPosition {
  deleted = false;
  constructor(
    public pos: number,
    readonly assoc: number,
    private readonly onDispose: (t: RichTextTrackedPosition) => void,
  ) {}
  update(mapping: RichTextMapping): void {
    const r = mapping.mapResult(this.pos, this.assoc);
    this.pos = r.pos;
    if (r.deleted) this.deleted = true;
  }
  dispose(): void {
    this.onDispose(this);
  }
}
