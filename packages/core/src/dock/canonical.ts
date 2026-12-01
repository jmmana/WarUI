/**
 * Canonical deterministic serialization (DOCK-A01-F23, issue #288).
 *
 * Framework-free and DOM-free. Canonical output rules:
 * - the layout is normalized first (same rules as `normalizeLayout`);
 * - object keys are sorted lexicographically (UTF-16 code units), array order
 *   is preserved;
 * - `sizes` arrays of split nodes are rounded to `sizePrecision` decimals
 *   (2..6, default 4) and balanced so the last entry makes the sum exactly 1,
 *   which keeps load -> save idempotent;
 * - numbers use the ECMAScript shortest round-trip format and `-0` is written
 *   as `0`; NaN and Infinity are rejected;
 * - with `omitDefaults`, values that normalization re-derives are left out:
 *   `orientation: 'horizontal'`, equal split sizes, and an `activePaneId`
 *   that is the first pane (or null for an empty group);
 * - unknown properties are kept (and sorted); values are never rounded
 *   outside `sizes`.
 *
 * Version control: commit `stringifyLayout(layout, { canonical: true,
 * omitDefaults: true, indent: 2 })` so a fractional-pixel resize and back
 * produces no diff.
 */
import { DockLayoutError, type DockNode } from './document-area.js';
import { normalizeLayout, type DockLayout } from './layout.js';

export interface CanonicalOptions {
  /** Decimal places for split sizes, an integer from 2 to 6. Default: 4. */
  sizePrecision?: number;
  /** Omit values that normalization restores. Default: false. */
  omitDefaults?: boolean;
}

export interface StringifyLayoutOptions extends CanonicalOptions {
  /** Opt in to canonical output. Default: false (plain JSON.stringify). */
  canonical?: boolean;
  /** Spaces per indentation level, an integer from 0 to 10. Default: 0. */
  indent?: number;
}

export const DEFAULT_SIZE_PRECISION = 4;

function resolvePrecision(precision: number | undefined): number {
  if (precision === undefined) return DEFAULT_SIZE_PRECISION;
  if (!Number.isInteger(precision) || precision < 2 || precision > 6) {
    throw new DockLayoutError('sizePrecision must be an integer from 2 to 6.');
  }
  return precision;
}

function resolveIndent(indent: number | undefined): number {
  if (indent === undefined) return 0;
  if (!Number.isInteger(indent) || indent < 0 || indent > 10) {
    throw new DockLayoutError('indent must be an integer from 0 to 10.');
  }
  return indent;
}

function roundSize(value: number, precision: number): number {
  const rounded = Number(value.toFixed(precision));
  return rounded === 0 ? 0 : rounded;
}

function canonicalNode(
  node: DockNode,
  precision: number,
  omitDefaults: boolean,
): DockNode {
  const out: DockNode = { ...node };
  if (Array.isArray(node.children)) {
    out.children = node.children.map((child) =>
      canonicalNode(child, precision, omitDefaults),
    );
  }
  if (node.type === 'split' && Array.isArray(node.sizes)) {
    const rounded = (node.sizes as number[]).map((v) => roundSize(v, precision));
    const count = node.children?.length ?? 0;
    const equal = count > 0 ? roundSize(1 / count, precision) : 0;
    if (omitDefaults && (count === 0 || rounded.every((v) => v === equal))) {
      delete out.sizes;
    } else {
      if (rounded.length > 1) {
        const head = rounded.slice(0, -1).reduce((a, b) => a + b, 0);
        rounded[rounded.length - 1] = roundSize(1 - head, precision);
      }
      out.sizes = rounded;
    }
  }
  if (omitDefaults) {
    if (node.type === 'split' && out.orientation === 'horizontal') {
      delete out.orientation;
    }
    if (Array.isArray(node.panes)) {
      const first = node.panes[0]?.id ?? null;
      if (out.activePaneId === first) delete out.activePaneId;
    }
  }
  return out;
}

function canonicalLayout(
  snapshot: DockLayout,
  options: CanonicalOptions,
): DockLayout {
  const precision = resolvePrecision(options.sizePrecision);
  const layout = normalizeLayout(snapshot).layout;
  return {
    ...layout,
    root: canonicalNode(layout.root, precision, options.omitDefaults === true),
  };
}

function isOmitted(value: unknown): boolean {
  return (
    value === undefined ||
    typeof value === 'function' ||
    typeof value === 'symbol'
  );
}

function write(value: unknown, indent: number, level: number): string {
  if (value === null) return 'null';
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      throw new DockLayoutError('Layouts cannot contain NaN or Infinity.');
    }
    return JSON.stringify(value === 0 ? 0 : value);
  }
  if (typeof value === 'string' || typeof value === 'boolean') {
    return JSON.stringify(value);
  }
  if (typeof value !== 'object') return 'null';
  const inner = indent > 0 ? `\n${' '.repeat(indent * (level + 1))}` : '';
  const outer = indent > 0 ? `\n${' '.repeat(indent * level)}` : '';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    const items = value.map((item) => write(item, indent, level + 1));
    return `[${inner}${items.join(`,${inner}`)}${outer}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((key) => !isOmitted(obj[key]))
    .sort();
  if (keys.length === 0) return '{}';
  const colon = indent > 0 ? ': ' : ':';
  const members = keys.map(
    (key) => `${JSON.stringify(key)}${colon}${write(obj[key], indent, level + 1)}`,
  );
  return `{${inner}${members.join(`,${inner}`)}${outer}}`;
}

/** Serializes any JSON-like value with sorted keys and a fixed number format. */
export function canonicalStringify(value: unknown, indent = 0): string {
  return write(value, indent, 0);
}

/**
 * Serializes a layout. Without `canonical` this is plain `JSON.stringify`;
 * with it the output is byte-identical for deep-equal normalized layouts.
 */
export function stringifyLayout(
  snapshot: DockLayout,
  options: StringifyLayoutOptions = {},
): string {
  const indent = resolveIndent(options.indent);
  if (!options.canonical) return JSON.stringify(snapshot, null, indent);
  return canonicalStringify(canonicalLayout(snapshot, options), indent);
}

/** 53-bit non-cryptographic string hash (cyrb53 style), over UTF-16 units. */
function hashText(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 =
    Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^
    Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 =
    Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^
    Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0))
    .toString(16)
    .padStart(14, '0');
}

/**
 * Stable 14-digit hex hash of a layout. NOT cryptographic: use it for caching
 * and change detection only. It hashes the compact canonical string by
 * default; pass `canonical: false` to hash the plain JSON string instead.
 * `indent` is ignored.
 */
export function layoutHash(
  snapshot: DockLayout,
  options: StringifyLayoutOptions = {},
): string {
  return hashText(
    stringifyLayout(snapshot, {
      ...options,
      canonical: options.canonical ?? true,
      indent: 0,
    }),
  );
}