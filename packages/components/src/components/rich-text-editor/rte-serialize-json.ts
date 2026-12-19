/** JSON, HTML and Markdown serialization, sanitized HTML parsing and versioned migration. */
import { normalizeDoc, stableStringify } from './rte-doc.js';
import {
  isSafeCssValue,
  richTextValueAttr,
  richTextValueCss,
} from './rte-marks.js';
import {
  attrStr,
  isSafeUrl,
  type RichTextMark,
  type RichTextNode,
  type RichTextSchema,
} from './rte-schema.js';

export const RICH_TEXT_FORMAT_VERSION = 1;
export interface RichTextEnvelope {
  format: 'warui-richtext';
  version: number;
  schemaVersion?: number;
  doc: RichTextNode;
}
export interface RichTextJsonOptions {
  stableKeyOrder?: boolean;
  schemaVersion?: number;
  fillDefaults?: boolean;
}
function withDefaults(
  schema: RichTextSchema,
  node: RichTextNode,
): RichTextNode {
  const out: RichTextNode = { type: node.type };
  const t = schema.nodes[node.type];
  const attrs = {
    ...(t ? (schema.defaultAttrs(node.type) ?? {}) : {}),
    ...(node.attrs ?? {}),
  };
  if (Object.keys(attrs).length) out.attrs = attrs;
  if (node.text !== undefined) out.text = node.text;
  if (node.marks?.length) {
    out.marks = node.marks.map((m) => {
      const d: Record<string, unknown> = {};
      for (const [k, a] of Object.entries(
        schema.marks[m.type]?.spec.attrs ?? {},
      ))
        if (a.default !== undefined) d[k] = a.default;
      const attrs2 = { ...d, ...(m.attrs ?? {}) };
      return Object.keys(attrs2).length
        ? { type: m.type, attrs: attrs2 }
        : { type: m.type };
    });
  }
  if (node.content)
    out.content = node.content.map((c) => withDefaults(schema, c));
  return out;
}
/** Serializes a document to a versioned JSON string (stable key order by default). */
export function toJSONString(
  schema: RichTextSchema,
  doc: RichTextNode,
  options: RichTextJsonOptions & { pretty?: boolean } = {},
): string {
  const env: RichTextEnvelope = {
    format: 'warui-richtext',
    version: RICH_TEXT_FORMAT_VERSION,
    ...(options.schemaVersion !== undefined
      ? { schemaVersion: options.schemaVersion }
      : {}),
    doc: options.fillDefaults === false ? doc : withDefaults(schema, doc),
  };
  const text =
    options.stableKeyOrder === false
      ? JSON.stringify(env, null, options.pretty ? 2 : 0)
      : JSON.stringify(
          JSON.parse(stableStringify(env)),
          null,
          options.pretty ? 2 : 0,
        );
  return text;
}
export const toEnvelope = (
  schema: RichTextSchema,
  doc: RichTextNode,
  options: RichTextJsonOptions = {},
): RichTextEnvelope =>
  JSON.parse(toJSONString(schema, doc, options)) as RichTextEnvelope;
/** Parses an envelope or bare document. Rejects newer format versions. */
export function fromJSON(
  schema: RichTextSchema,
  input: string | object,
): { doc: RichTextNode; schemaVersion?: number } {
  const raw =
    typeof input === 'string'
      ? (JSON.parse(input) as Record<string, unknown>)
      : (input as Record<string, unknown>);
  if (raw['format'] === 'warui-richtext') {
    if (Number(raw['version']) > RICH_TEXT_FORMAT_VERSION)
      throw new Error(
        `Document format version ${String(raw['version'])} is newer than this editor supports (${RICH_TEXT_FORMAT_VERSION})`,
      );
    const v = raw['schemaVersion'];
    return {
      doc: raw['doc'] as RichTextNode,
      ...(typeof v === 'number' ? { schemaVersion: v } : {}),
    };
  }
  void schema;
  return { doc: raw as unknown as RichTextNode };
}

// Versioned schema migration
export type RichTextMigration = (doc: RichTextNode) => RichTextNode;
export interface RichTextMigrationReport {
  from: number;
  to: number;
  applied: number[];
  fallback: boolean;
}
/** Executes migrateDocument. */
export function migrateDocument(
  schema: RichTextSchema,
  input: { doc: RichTextNode; schemaVersion?: number },
  migrations: Record<number, RichTextMigration>,
  current: number,
  options: { failOnMissing?: boolean } = {},
): { doc: RichTextNode; report: RichTextMigrationReport } {
  const from = input.schemaVersion ?? current;
  if (from > current)
    throw new Error(
      `Document schema version ${from} is newer than the editor schema version ${current}`,
    );
  let doc = input.doc;
  const applied: number[] = [];
  let fallback = false;
  for (let v = from; v < current; v++) {
    const fn = migrations[v];
    if (!fn) {
      if (options.failOnMissing)
        throw new Error(
          `No migration registered from schema version ${v} to ${v + 1}`,
        );
      fallback = true;
      continue;
    }
    doc = fn(structuredClone(doc));
    applied.push(v);
  }
  doc = normalizeDoc(schema, doc).doc;
  return { doc, report: { from, to: current, applied, fallback } };
}

// HTML
export const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const escAttr = (s: string): string => esc(s).replace(/"/g, '&quot;');
