/**
 * Layout documents, persistence and diffing (DASH-A06). Pure and DOM-free.
 * Storage is injected (anything with getItem/setItem/removeItem), so the
 * module runs in Node, Workers and during SSR.
 *
 * Document shape (`LayoutDocument`):
 *   { version, panels: [{ id, x, y, w, h, ...facets }], meta?, breakpoints? }
 * Documents without `version` are treated as version 1.
 * Facets (F12): 'geometry' (x, y, w, h, never excludable), 'static', 'z',
 * 'label', 'state' (per-panel serializer output).
 */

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

export type FallbackPolicy = 'default' | 'lastGood' | 'throw';

export interface RestoreResult {
  panels: PanelRecord[] | undefined;
  source: 'document' | 'default' | 'lastGood';
  errors: DocumentError[];
}

/** Restore (F02, F14): parse JSON, validate, apply or fall back safely. */
export function restoreLayout(
  json: string | unknown,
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

export interface LayoutDiff {
  added: string[];
  removed: string[];
  moved: { id: string; from: { x: number; y: number }; to: { x: number; y: number } }[];
  resized: { id: string; from: { w: number; h: number }; to: { w: number; h: number } }[];
}

/** Deterministic diff, operations ordered by id (F26). */
export function diffLayouts(a: readonly PanelRecord[], b: readonly PanelRecord[]): LayoutDiff {
  const byId = (l: readonly PanelRecord[]) => new Map(l.map((p) => [p.id, p]));
  const am = byId(a);
  const bm = byId(b);
  const ids = [...new Set([...am.keys(), ...bm.keys()])].sort();
  const diff: LayoutDiff = { added: [], removed: [], moved: [], resized: [] };
  for (const id of ids) {
    const p = am.get(id);
    const q = bm.get(id);
    if (!p && q) diff.added.push(id);
    else if (p && !q) diff.removed.push(id);
    else if (p && q) {
      if (p.x !== q.x || p.y !== q.y) diff.moved.push({ id, from: { x: p.x, y: p.y }, to: { x: q.x, y: q.y } });
      if (p.w !== q.w || p.h !== q.h) diff.resized.push({ id, from: { w: p.w, h: p.h }, to: { w: q.w, h: q.h } });
    }
  }
  return diff;
}

export const isEmptyDiff = (d: LayoutDiff): boolean =>
  d.added.length + d.removed.length + d.moved.length + d.resized.length === 0;

/** Plain-language summary; `messages` can override each template for localization. */
export function summarizeDiff(
  d: LayoutDiff,
  messages: Partial<Record<'none' | 'added' | 'removed' | 'moved' | 'resized', (ids: string) => string>> = {},
): string[] {
  if (isEmptyDiff(d)) return [messages.none?.('') ?? 'No changes'];
  const out: string[] = [];
  if (d.added.length) out.push(messages.added?.(d.added.join(', ')) ?? `Added: ${d.added.join(', ')}`);
  if (d.removed.length) out.push(messages.removed?.(d.removed.join(', ')) ?? `Removed: ${d.removed.join(', ')}`);
  for (const m of d.moved) out.push(messages.moved?.(m.id) ?? `${m.id} moved from (${m.from.x}, ${m.from.y}) to (${m.to.x}, ${m.to.y})`);
  for (const r of d.resized) out.push(messages.resized?.(r.id) ?? `${r.id} resized from ${r.from.w}x${r.from.h} to ${r.to.w}x${r.to.h}`);
  return out;
}

/** Structural equality of two panel lists, independent of order (F11). */
export function sameLayout(a: readonly PanelRecord[], b: readonly PanelRecord[]): boolean {
  const norm = (l: readonly PanelRecord[]) => JSON.stringify([...l].sort((p, q) => (p.id < q.id ? -1 : 1)).map((p) => [p.id, p.x, p.y, p.w, p.h, p.static ?? false]));
  return norm(a) === norm(b);
}

/** Dirty tracking against a baseline. `change` fires only on transitions (F11). */
export function createDirtyTracker(baseline: readonly PanelRecord[], onChange?: (dirty: boolean) => void) {
  let base = baseline.map((p) => ({ ...p }));
  let dirty = false;
  return {
    update(current: readonly PanelRecord[]): boolean {
      const next = !sameLayout(base, current);
      if (next !== dirty) {
        dirty = next;
        onChange?.(dirty);
      }
      return dirty;
    },
    markClean(current: readonly PanelRecord[]): void {
      base = current.map((p) => ({ ...p }));
      if (dirty) {
        dirty = false;
        onChange?.(false);
      }
    },
    isDirty: () => dirty,
  };
}

/** Deterministic storage key (F10). Separator ':'; segments escape ':' and '%' as percent codes. */
export function resolveStorageKey(namespace: string, scope: readonly (string | number)[] = []): string {
  const esc = (s: string | number) => String(s).replace(/%/g, '%25').replace(/:/g, '%3A');
  return [namespace, ...scope].map(esc).join(':');
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createMemoryStorage(): StorageLike & { size(): number } {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
    removeItem: (k) => void map.delete(k),
    size: () => map.size,
  };
}

export interface PersistenceAdapter {
  load(key: string): Promise<string | null> | string | null;
  save(key: string, value: string): Promise<void> | void;
  remove(key: string): Promise<void> | void;
}

/** Wraps localStorage, sessionStorage or any StorageLike (F07, F08, F23). */
export function storageAdapter(storage: StorageLike): PersistenceAdapter {
  return {
    load: (k) => storage.getItem(k),
    save: (k, v) => storage.setItem(k, v),
    remove: (k) => storage.removeItem(k),
  };
}

export interface Persistence {
  /** Schedules a save (debounce mode) or only records it (manual). */
  request(doc: LayoutDocument): void;
  flush(): Promise<void>;
  load(): Promise<LayoutDocument | undefined>;
  setKey(key: string): Promise<void>;
  pending(): boolean;
  writes(): number;
}

export interface Timers {
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

export const realTimers: Timers = {
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

/**
 * Save timing (F09, F10). `debounce` performs one write per quiet period,
 * `manual` never writes by itself. `flush()` writes the pending document now.
 * `setKey()` flushes pending state to the old key before switching.
 */
export function createPersistence(options: {
  adapter: PersistenceAdapter;
  key: string;
  mode?: 'debounce' | 'manual';
  delay?: number;
  timers?: Timers;
  onSaved?: (doc: LayoutDocument) => void;
}): Persistence {
  const timers = options.timers ?? realTimers;
  let key = options.key;
  let handle: unknown;
  let queued: LayoutDocument | undefined;
  let count = 0;
  const write = async () => {
    if (handle !== undefined) timers.clear(handle);
    handle = undefined;
    if (!queued) return;
    const doc = queued;
    queued = undefined;
    await options.adapter.save(key, stringifyLayout(doc));
    count++;
    options.onSaved?.(doc);
  };
  return {
    request(doc) {
      queued = doc;
      if ((options.mode ?? 'debounce') === 'manual') return;
      if (handle !== undefined) timers.clear(handle);
      handle = timers.set(() => void write(), options.delay ?? 300);
    },
    flush: write,
    async load() {
      const raw = await options.adapter.load(key);
      if (raw === null) return undefined;
      try {
        return JSON.parse(raw) as LayoutDocument;
      } catch {
        return undefined;
      }
    },
    async setKey(next) {
      await write();
      key = next;
    },
    pending: () => queued !== undefined,
    writes: () => count,
  };
}

export interface RemoteRecord {
  revision: number;
  value: string;
}

export interface RemoteBackend {
  get(key: string): Promise<RemoteRecord | undefined>;
  /** Rejects with { conflict: true } when expectedRevision is stale, or { retryable: true } for transient errors. */
  put(key: string, value: string, expectedRevision: number): Promise<RemoteRecord>;
}

export type LayoutConflictStrategy = 'local' | 'remote' | 'prompt';

export interface RemoteSaveResult {
  status: 'saved' | 'conflict' | 'failed';
  revision?: number;
  attempts: number;
  conflict?: { local: LayoutDocument; remote: LayoutDocument; diff: LayoutDiff };
}

/**
 * Remote save with revision check (F21, F22). Retries only retryable errors
 * with exponential backoff and jitter (the delays are returned, `sleep` is
 * injected). A conflict is resolved by `strategy`: 'local' overwrites with the
 * remote revision, 'remote' keeps the remote copy, 'prompt' reports both
 * documents and the diff without discarding either.
 */
export async function saveRemote(
  backend: RemoteBackend,
  key: string,
  local: LayoutDocument,
  knownRevision: number,
  options: { strategy?: LayoutConflictStrategy; maxRetries?: number; baseDelay?: number; random?: () => number; sleep?: (ms: number) => Promise<void> } = {},
): Promise<RemoteSaveResult> {
  const max = options.maxRetries ?? 3;
  const sleep = options.sleep ?? (async () => {});
  const random = options.random ?? Math.random;
  let attempts = 0;
  let revision = knownRevision;
  for (;;) {
    attempts++;
    try {
      const saved = await backend.put(key, stringifyLayout(local), revision);
      return { status: 'saved', revision: saved.revision, attempts };
    } catch (error) {
      const e = error as { conflict?: boolean; retryable?: boolean };
      if (e.conflict) {
        const remote = await backend.get(key);
        const remoteDoc = JSON.parse(remote?.value ?? '{"version":1,"panels":[]}') as LayoutDocument;
        const strategy = options.strategy ?? 'prompt';
        if (strategy === 'local') {
          revision = remote?.revision ?? revision;
          continue;
        }
        if (strategy === 'remote') return { status: 'saved', revision: remote?.revision, attempts };
        return { status: 'conflict', attempts, conflict: { local, remote: remoteDoc, diff: diffLayouts(local.panels, remoteDoc.panels) } };
      }
      if (!e.retryable || attempts > max) return { status: 'failed', attempts };
      await sleep((options.baseDelay ?? 100) * 2 ** (attempts - 1) * (0.5 + random() / 2));
    }
  }
}

export type ChangeReason = 'drag' | 'resize' | 'add' | 'remove' | 'api' | 'preset' | 'reset' | 'migration' | 'sync' | 'panelState';
export type ChangePhase = 'preview' | 'commit' | 'cancel';

export interface ChangeMeta {
  reason: ChangeReason;
  phase: ChangePhase;
  panelIds: string[];
}

/** Ids whose geometry changed, including panels displaced by compaction (F05). */
export function changedIds(before: readonly PanelRecord[], after: readonly PanelRecord[]): string[] {
  const d = diffLayouts(before, after);
  return [...new Set([...d.added, ...d.removed, ...d.moved.map((m) => m.id), ...d.resized.map((r) => r.id)])].sort();
}

export interface LayoutStore {
  getLayout(): PanelRecord[];
  /** Controlled mode ignores internal updates until the host passes a new layout. */
  setLayout(next: readonly PanelRecord[], reason: ChangeReason, phase?: ChangePhase): void;
  reset(): void;
  controlled(): boolean;
}

/**
 * Controlled and uncontrolled state (F03, F04, F05, F06). Uncontrolled:
 * `defaultLayout` is read once; later changes to the prop are ignored.
 * Controlled: `layout` is the single source of truth; `setLayout` only calls
 * `onLayoutChange(next, meta)` and the host decides. Preview events are only
 * emitted for drag and resize reasons.
 */
export function createLayoutStore(options: {
  defaultLayout?: readonly PanelRecord[];
  layout?: readonly PanelRecord[];
  onLayoutChange?: (next: PanelRecord[], meta: ChangeMeta) => void;
}): LayoutStore {
  const initial = (options.layout ?? options.defaultLayout ?? []).map((p) => ({ ...p }));
  let state = initial.map((p) => ({ ...p }));
  const isControlled = options.layout !== undefined;
  const defaults = (options.defaultLayout ?? initial).map((p) => ({ ...p }));
  return {
    getLayout: () => (isControlled ? (options.layout as PanelRecord[]).map((p) => ({ ...p })) : state.map((p) => ({ ...p }))),
    setLayout(next, reason, phase = 'commit') {
      if (phase === 'preview' && reason !== 'drag' && reason !== 'resize') return;
      const before = isControlled ? (options.layout as PanelRecord[]) : state;
      const meta: ChangeMeta = { reason, phase, panelIds: changedIds(before, next) };
      if (phase === 'cancel') return void options.onLayoutChange?.(before.map((p) => ({ ...p })), meta);
      if (!isControlled && phase === 'commit') state = next.map((p) => ({ ...p }));
      options.onLayoutChange?.(next.map((p) => ({ ...p })), meta);
    },
    reset() {
      this.setLayout(defaults, 'reset');
    },
    controlled: () => isControlled,
  };
}

/** Per-breakpoint document (F24): only edited breakpoints are stored. */
export function setBreakpointLayout(doc: LayoutDocument, breakpoint: string, panels: readonly PanelRecord[]): LayoutDocument {
  return { ...doc, breakpoints: { ...doc.breakpoints, [breakpoint]: panels.map((p) => ({ ...p })) } };
}

export function resetBreakpointLayout(doc: LayoutDocument, breakpoint?: string): LayoutDocument {
  if (!breakpoint) return { ...doc, breakpoints: undefined };
  const { [breakpoint]: _removed, ...rest } = doc.breakpoints ?? {};
  void _removed;
  return { ...doc, breakpoints: rest };
}

export interface PresetStore {
  list(): { id: string; name: string; builtin: boolean }[];
  get(id: string): PanelRecord[] | undefined;
  save(name: string, panels: readonly PanelRecord[]): string;
  rename(id: string, name: string): boolean;
  remove(id: string): boolean;
}

/** Built-in and user presets (F18, F19). Built-ins cannot be renamed or removed. */
export function createPresetStore(builtins: Record<string, { name: string; panels: readonly PanelRecord[] }>): PresetStore {
  const user = new Map<string, { name: string; panels: PanelRecord[] }>();
  let counter = 0;
  return {
    list: () => [
      ...Object.entries(builtins).map(([id, p]) => ({ id, name: p.name, builtin: true })),
      ...[...user].map(([id, p]) => ({ id, name: p.name, builtin: false })),
    ],
    get: (id) => (builtins[id]?.panels ?? user.get(id)?.panels)?.map((p) => ({ ...p })),
    save(name, panels) {
      const id = `user-${++counter}`;
      user.set(id, { name, panels: panels.map((p) => ({ ...p })) });
      return id;
    },
    rename(id, name) {
      const p = user.get(id);
      if (!p || name.trim() === '') return false;
      p.name = name;
      return true;
    },
    remove: (id) => user.delete(id),
  };
}

/** File export/import (F20). Import validates and never throws. */
export function exportLayoutFile(doc: LayoutDocument): { filename: string; mime: string; content: string } {
  return { filename: 'dashboard-layout.json', mime: 'application/json', content: stringifyLayout(doc, true) };
}

export function importLayoutFile(content: string): { document?: LayoutDocument; errors: DocumentError[] } {
  const r = restoreLayout(content, { fallback: 'default' });
  if (r.source !== 'document') return { errors: r.errors.length ? r.errors : [{ path: '', code: 'not-object' }] };
  return { document: JSON.parse(content) as LayoutDocument, errors: [] };
}
