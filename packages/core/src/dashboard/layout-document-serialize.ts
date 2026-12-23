import type { LayoutItem } from './collision-modes.js';

export const layoutFacets = ['geometry', 'static', 'z', 'label', 'state'] as const;

export type LayoutFacet = (typeof layoutFacets)[number];


export interface PanelRecord {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  static?: boolean;
  z?: number;
  label?: string;
  state?: unknown;
  [extra: string]: unknown;
}


export interface LayoutDocument {
  version: number;
  panels: PanelRecord[];
  meta?: Record<string, unknown>;
  /** Per-breakpoint layouts (F24); only edited breakpoints are present. */
  breakpoints?: Record<string, PanelRecord[]>;
}


export const currentLayoutVersion = 2;


export interface SerializeOptions {
  /** Facets to leave out. 'geometry' cannot be excluded (it is ignored with a warning). */
  exclude?: readonly LayoutFacet[];
  /** Per-panel state serializers keyed by panel id (F13). Failures are isolated to the panel. */
  serializers?: Readonly<Record<string, () => unknown>>;
  meta?: Record<string, unknown>;
  version?: number;
}


export interface SerializeResult {
  document: LayoutDocument;
  warnings: string[];
}


const isJson = (v: unknown): boolean => {
  try {
    return JSON.stringify(v) !== undefined;
  } catch {
    return false;
  }
};


export function serializeLayout(
  items: readonly LayoutItem[],
  options: SerializeOptions = {},
): SerializeResult {
  const warnings: string[] = [];
  const exclude = new Set(options.exclude ?? []);
  if (exclude.delete('geometry')) warnings.push('geometry cannot be excluded');
  const panels = [...items]
    .sort((a, b) => a.y - b.y || a.x - b.x || (a.id < b.id ? -1 : 1))
    .map((item): PanelRecord => {
      const rec: PanelRecord = { id: item.id, x: item.x, y: item.y, w: item.w, h: item.h };
      if (item.static && !exclude.has('static')) rec.static = true;
      if (item.z !== undefined && !exclude.has('z')) rec.z = item.z;
      if (item.label !== undefined && !exclude.has('label')) rec.label = item.label;
      const serializer = options.serializers?.[item.id];
      if (serializer && !exclude.has('state')) {
        try {
          const state = serializer();
          if (isJson(state)) rec.state = state;
          else warnings.push(`state of ${item.id} is not JSON`);
        } catch (error) {
          warnings.push(`serializer of ${item.id} failed: ${(error as Error).message}`);
        }
      }
      return rec;
    });
  const document: LayoutDocument = { version: options.version ?? currentLayoutVersion, panels };
  if (options.meta) document.meta = options.meta;
  return { document, warnings };
}


export function stringifyLayout(doc: LayoutDocument, pretty = false): string {
  return JSON.stringify(doc, null, pretty ? 2 : undefined);
}


export type DocumentErrorCode =
  | 'not-object'
  | 'missing-field'
  | 'duplicate-id'
  | 'non-integer'
  | 'invalid-size'
  | 'negative-position'
  | 'invalid-version';


export interface DocumentError {
  /** JSON pointer, for example /panels/2/w. */
  path: string;
  code: DocumentErrorCode;
}


/** Pure schema validation (F14). Never throws. */
export function validateLayoutDocument(input: unknown): { valid: boolean; errors: DocumentError[] } {
  const errors: DocumentError[] = [];
  const add = (path: string, code: DocumentErrorCode) => errors.push({ path, code });
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    add('', 'not-object');
    return { valid: false, errors };
  }
  const doc = input as Record<string, unknown>;
  if (doc.version !== undefined && (!Number.isInteger(doc.version) || (doc.version as number) < 1))
    add('/version', 'invalid-version');
  if (!Array.isArray(doc.panels)) {
    add('/panels', 'missing-field');
    return { valid: false, errors };
  }
  const seen = new Set<string>();
  doc.panels.forEach((p: unknown, i) => {
    const base = `/panels/${i}`;
    if (typeof p !== 'object' || p === null) return add(base, 'not-object');
    const rec = p as Record<string, unknown>;
    if (typeof rec.id !== 'string' || rec.id === '') add(`${base}/id`, 'missing-field');
    else if (seen.has(rec.id)) add(`${base}/id`, 'duplicate-id');
    else seen.add(rec.id);
    for (const f of ['x', 'y', 'w', 'h']) {
      const v = rec[f];
      if (v === undefined) add(`${base}/${f}`, 'missing-field');
      else if (typeof v !== 'number' || !Number.isInteger(v)) add(`${base}/${f}`, 'non-integer');
      else if ((f === 'w' || f === 'h') && v < 1) add(`${base}/${f}`, 'invalid-size');
      else if ((f === 'x' || f === 'y') && v < 0) add(`${base}/${f}`, 'negative-position');
    }
  });
  return { valid: errors.length === 0, errors };
}
