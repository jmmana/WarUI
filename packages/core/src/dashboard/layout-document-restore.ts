import { type PanelRecord, type DocumentError, validateLayoutDocument, type LayoutDocument, currentLayoutVersion } from './layout-document-serialize.js';

export type FallbackPolicy = 'default' | 'lastGood' | 'throw';


export interface RestoreResult {
  panels: PanelRecord[] | undefined;
  source: 'document' | 'default' | 'lastGood';
  errors: DocumentError[];
}


/** Restore (F02, F14): parse JSON, validate, apply or fall back safely. */
export function restoreLayout(
  json: unknown,
  options: { fallback?: FallbackPolicy; defaultPanels?: PanelRecord[]; lastGood?: PanelRecord[] } = {},
): RestoreResult {
  let parsed: unknown = json;
  if (typeof json === 'string') {
    try {
      parsed = JSON.parse(json);
    } catch {
      parsed = undefined;
    }
  }
  const check = validateLayoutDocument(parsed);
  if (check.valid) return { panels: (parsed as LayoutDocument).panels.map((p) => ({ ...p })), source: 'document', errors: [] };
  const policy = options.fallback ?? 'default';
  if (policy === 'throw') throw new RangeError(`Invalid layout document: ${check.errors[0]?.path ?? ''}`);
  if (policy === 'lastGood' && options.lastGood)
    return { panels: options.lastGood, source: 'lastGood', errors: check.errors };
  return { panels: options.defaultPanels, source: 'default', errors: check.errors };
}


export interface Migration {
  /** Version this step upgrades from; produces from + 1. */
  from: number;
  up(doc: LayoutDocument): LayoutDocument;
}


export interface LayoutMigrationResult {
  document: LayoutDocument;
  migrated: boolean;
  /** Pre-migration copy when backupOriginal is true. */
  backup?: LayoutDocument;
  error?: { code: 'gap' | 'invalid-result' | 'future-version'; missingFrom?: number };
}


/** Migration chain (F16, F17). Runs without a component. Steps get deep copies. */
export function migrateLayout(
  input: LayoutDocument,
  migrations: readonly Migration[],
  options: { target?: number; backupOriginal?: boolean; future?: 'default' | 'keep' } = {},
): LayoutMigrationResult {
  const target = options.target ?? currentLayoutVersion;
  let doc = structuredClone(input);
  let version = doc.version ?? 1;
  if (version > target)
    return { document: doc, migrated: false, error: options.future === 'keep' ? undefined : { code: 'future-version' } };
  const backup = options.backupOriginal ? structuredClone(input) : undefined;
  const start = version;
  while (version < target) {
    const step = migrations.find((m) => m.from === version);
    if (!step) return { document: input, migrated: false, error: { code: 'gap', missingFrom: version } };
    doc = step.up(structuredClone(doc));
    doc.version = ++version;
  }
  if (!validateLayoutDocument(doc).valid)
    return { document: input, migrated: false, error: { code: 'invalid-result' } };
  return { document: doc, migrated: version !== start, backup };
}


export type ReconcileStrategy = 'firstFit' | 'defaultPosition';


export interface ReconcileResult {
  panels: PanelRecord[];
  dropped: string[];
  retained: string[];
  added: string[];
}


const overlaps = (a: PanelRecord, b: PanelRecord): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;


/**
 * Reconciliation (F15). Saved panels whose id is no longer known are dropped
 * ('drop') or retained untouched ('retain'). Known panels missing from the
 * document are added by `firstFit` (first free slot scanning y, x) or at their
 * `defaultPosition`, falling back to first fit when that spot is occupied.
 * Never produces overlaps among kept panels.
 */
export function reconcileLayout(
  saved: readonly PanelRecord[],
  known: readonly PanelRecord[],
  columns: number,
  options: { unknown?: 'drop' | 'retain'; missing?: ReconcileStrategy } = {},
): ReconcileResult {
  const knownIds = new Set(known.map((k) => k.id));
  const kept = saved.filter((p) => knownIds.has(p.id)).map((p) => ({ ...p }));
  const orphans = saved.filter((p) => !knownIds.has(p.id));
  const dropped = options.unknown === 'retain' ? [] : orphans.map((p) => p.id);
  const retained = options.unknown === 'retain' ? orphans.map((p) => p.id) : [];
  const placed = [...kept, ...(options.unknown === 'retain' ? orphans.map((p) => ({ ...p })) : [])];
  const added: string[] = [];
  for (const def of known.filter((k) => !saved.some((s) => s.id === k.id))) {
    const candidate = { ...def, w: Math.min(def.w, columns) };
    const fits = (c: PanelRecord) => c.x + c.w <= columns && !placed.some((o) => overlaps(c, o));
    if (!(options.missing === 'defaultPosition' && fits(candidate))) {
      candidate.x = 0;
      candidate.y = 0;
      while (!fits(candidate)) {
        candidate.x++;
        if (candidate.x + candidate.w > columns) {
          candidate.x = 0;
          candidate.y++;
        }
      }
    }
    placed.push(candidate);
    added.push(def.id);
  }
  return { panels: placed, dropped, retained, added };
}
