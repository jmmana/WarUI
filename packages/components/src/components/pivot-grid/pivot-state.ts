/** State persistence helpers of the pivot grid: envelope, slices, migrations, history, views, URL. */

export const STATE_SCHEMA_VERSION = 1;
export const STATE_COMPONENT = 'WarPivotGrid';

export type WarPivotGridStateSlice =
  | 'fields'
  | 'layout'
  | 'expansion'
  | 'widths'
  | 'filters'
  | 'sorts'
  | 'formats';

export const STATE_SLICES: readonly WarPivotGridStateSlice[] = [
  'fields',
  'layout',
  'expansion',
  'widths',
  'filters',
  'sorts',
  'formats',
];

export type WarPivotGridStatePayload = Partial<
  Record<WarPivotGridStateSlice, unknown>
> & { extensions?: Record<string, unknown> };

export interface WarPivotGridStateEnvelope {
  schemaVersion: number;
  component: string;
  createdAt: string;
  appTag?: string;
  payload: WarPivotGridStatePayload;
}

export type WarPivotGridStateDiagnosticCode =
  | 'invalid-type'
  | 'unknown-property'
  | 'unsupported-version'
  | 'wrong-component'
  | 'missing-member'
  | 'forbidden-key'
  | 'too-large'
  | 'too-deep'
  | 'not-json'
  | 'invalid-slice';

export interface WarPivotGridStateDiagnostic {
  code: WarPivotGridStateDiagnosticCode;
  path: string;
  severity: 'error' | 'warning';
  message: string;
}

export class WarPivotGridStateError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'WarPivotGridStateError';
  }
}

export function isStateEnvelope(v: unknown): v is WarPivotGridStateEnvelope {
  if (!v || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  return (
    Number.isInteger(e['schemaVersion']) &&
    typeof e['component'] === 'string' &&
    typeof e['createdAt'] === 'string' &&
    !Number.isNaN(Date.parse(e['createdAt'])) &&
    !!e['payload'] &&
    typeof e['payload'] === 'object'
  );
}

/** JSON with sorted keys, so equal states compare equal. */
export function stable(v: unknown): string {
  const seen = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(seen);
    if (x && typeof x === 'object') {
      const o: Record<string, unknown> = {};
      for (const k of Object.keys(x).sort()) {
        const val = (x as Record<string, unknown>)[k];
        if (val !== undefined && typeof val !== 'function') o[k] = seen(val);
      }
      return o;
    }
    return x;
  };
  return JSON.stringify(seen(v));
}

export const clone = <T>(v: T): T =>
  v === undefined ? v : (JSON.parse(JSON.stringify(v)) as T);

export function envelope(
  payload: WarPivotGridStatePayload,
  appTag?: string,
  now = new Date(),
): WarPivotGridStateEnvelope {
  return {
    schemaVersion: STATE_SCHEMA_VERSION,
    component: STATE_COMPONENT,
    createdAt: now.toISOString(),
    ...(appTag ? { appTag } : {}),
    payload,
  };
}

/** The slices of a payload that survive `include` / `exclude`. */
export function pickSlices(
  payload: WarPivotGridStatePayload,
  include?: readonly WarPivotGridStateSlice[],
  exclude?: readonly WarPivotGridStateSlice[],
): WarPivotGridStatePayload {
  if (include && exclude)
    throw new WarPivotGridStateError(
      'config-include-exclude',
      'Use either include or exclude, not both.',
    );
  const out: WarPivotGridStatePayload = {};
  for (const s of STATE_SLICES) {
    if (include && !include.includes(s)) continue;
    if (exclude?.includes(s)) continue;
    if (payload[s] !== undefined) out[s] = payload[s];
  }
  if (payload.extensions && !include) out.extensions = payload.extensions;
  return out;
}

export function changedSlices(
  a: WarPivotGridStatePayload,
  b: WarPivotGridStatePayload,
): WarPivotGridStateSlice[] {
  return STATE_SLICES.filter((s) => stable(a[s]) !== stable(b[s]));
}

// security

export interface WarPivotGridStateSecurity {
  maxBytes?: number;
  maxDepth?: number;
  allowCustomFormatters?: boolean;
  trustedSources?: readonly string[];
}

const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

/** Copies `input` without forbidden keys, limited in depth; reports what was dropped. */
export function sanitize(
  input: unknown,
  sec: WarPivotGridStateSecurity,
  diagnostics: WarPivotGridStateDiagnostic[],
): unknown {
  const maxDepth = sec.maxDepth ?? 32;
  const walk = (v: unknown, depth: number, path: string): unknown => {
    if (depth > maxDepth) {
      diagnostics.push({
        code: 'too-deep',
        path,
        severity: 'error',
        message: `Nesting deeper than ${maxDepth} levels.`,
      });
      return undefined;
    }
    if (Array.isArray(v))
      return v.map((x, i) => walk(x, depth + 1, `${path}[${i}]`));
    if (v && typeof v === 'object') {
      const out: Record<string, unknown> = Object.create(null) as Record<
        string,
        unknown
      >;
      for (const k of Object.keys(v)) {
        if (FORBIDDEN.has(k)) {
          diagnostics.push({
            code: 'forbidden-key',
            path: `${path}.${k}`,
            severity: 'warning',
            message: `The key "${k}" was removed.`,
          });
          continue;
        }
        out[k] = walk(
          (v as Record<string, unknown>)[k],
          depth + 1,
          `${path}.${k}`,
        );
      }
      return out;
    }
    if (typeof v === 'function') return undefined;
    return v;
  };
  const plain = walk(input, 0, '$');
  return plain === undefined ? undefined : JSON.parse(JSON.stringify(plain));
}

/** Parses text with a size and depth check before the result is used. */
export function parseState(
  text: string,
  sec: WarPivotGridStateSecurity,
  diagnostics: WarPivotGridStateDiagnostic[],
): unknown {
  const maxBytes = sec.maxBytes ?? 1_000_000;
  if (text.length > maxBytes) {
    diagnostics.push({
      code: 'too-large',
      path: '$',
      severity: 'error',
      message: `The state is larger than ${maxBytes} bytes.`,
    });
    return undefined;
  }
  // Depth is measured on the raw text, before the parser builds the objects.
  let d = 0;
  let max = 0;
  let inStr = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inStr) {
      if (c === '\\') i++;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === '{' || c === '[') {
      d++;
      if (d > max) max = d;
    } else if (c === '}' || c === ']') d--;
  }
  if (max > (sec.maxDepth ?? 32)) {
    diagnostics.push({
      code: 'too-deep',
      path: '$',
      severity: 'error',
      message: `Nesting deeper than ${sec.maxDepth ?? 32} levels.`,
    });
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    diagnostics.push({
      code: 'not-json',
      path: '$',
      severity: 'error',
      message: 'The state is not valid JSON.',
    });
    return undefined;
  }
}

// validation

const SHAPES: Record<WarPivotGridStateSlice, 'array' | 'object'> = {
  fields: 'object',
  layout: 'object',
  expansion: 'object',
  widths: 'object',
  filters: 'object',
  sorts: 'object',
  formats: 'object',
};

export function validateState(state: unknown): WarPivotGridStateDiagnostic[] {
  const out: WarPivotGridStateDiagnostic[] = [];
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    out.push({
      code: 'invalid-type',
      path: '$',
      severity: 'error',
      message: 'The state must be an object.',
    });
    return out;
  }
  let payload: Record<string, unknown> = state as Record<string, unknown>;
  if (isStateEnvelope(state)) {
    if (state.component !== STATE_COMPONENT)
      out.push({
        code: 'wrong-component',
        path: '$.component',
        severity: 'error',
        message: `The state is for "${state.component}", not ${STATE_COMPONENT}.`,
      });
    if (state.schemaVersion > STATE_SCHEMA_VERSION)
      out.push({
        code: 'unsupported-version',
        path: '$.schemaVersion',
        severity: 'error',
        message: `Schema version ${state.schemaVersion} is newer than ${STATE_SCHEMA_VERSION}.`,
      });
    payload = state.payload as Record<string, unknown>;
  }
  const base = isStateEnvelope(state) ? '$.payload' : '$';
  for (const [k, v] of Object.entries(payload)) {
    if (k === 'extensions') continue;
    if (!(STATE_SLICES as readonly string[]).includes(k)) {
      out.push({
        code: 'unknown-property',
        path: `${base}.${k}`,
        severity: 'warning',
        message: `Unknown property "${k}"; it is kept under extensions.`,
      });
      continue;
    }
    const want = SHAPES[k as WarPivotGridStateSlice];
    const ok =
      want === 'array'
        ? Array.isArray(v)
        : !!v && typeof v === 'object' && !Array.isArray(v);
    if (!ok)
      out.push({
        code: 'invalid-slice',
        path: `${base}.${k}`,
        severity: 'error',
        message: `The slice "${k}" must be an ${want}.`,
      });
  }
  const f = payload['fields'] as Record<string, unknown> | undefined;
  if (f && typeof f === 'object')
    for (const k of ['rows', 'columns', 'values'])
      if (f[k] !== undefined && !Array.isArray(f[k]))
        out.push({
          code: 'invalid-type',
          path: `${base}.fields.${k}`,
          severity: 'error',
          message: `fields.${k} must be an array.`,
        });
  return out;
}

/** Unknown properties of a payload, to be re-saved under `extensions`. */
export function splitExtensions(
  payload: Record<string, unknown>,
): WarPivotGridStatePayload {
  const out: WarPivotGridStatePayload = {};
  const ext: Record<string, unknown> = {
    ...(payload['extensions'] as Record<string, unknown> | undefined),
  };
  for (const [k, v] of Object.entries(payload)) {
    if ((STATE_SLICES as readonly string[]).includes(k))
      out[k as WarPivotGridStateSlice] = v;
    else if (k !== 'extensions') ext[k] = v;
  }
  if (Object.keys(ext).length) out.extensions = ext;
  return out;
}

// migrations

type Migration = (state: WarPivotGridStatePayload) => WarPivotGridStatePayload;
const migrations = new Map<
  string,
  { from: number; to: number; fn: Migration }
>();

export function registerStateMigration(
  from: number,
  to: number,
  fn: Migration,
): void {
  migrations.set(`${from}>${to}`, { from, to, fn });
}

/** Sequential steps from `from` to `to`; the first missing step is reported. */
export function getMigrationPath(
  from: number,
  to: number,
): { steps: [number, number][]; gap?: number } {
  const steps: [number, number][] = [];
  let v = from;
  while (v < to) {
    const next = [...migrations.values()]
      .filter((m) => m.from === v)
      .sort((a, b) => a.to - b.to)[0];
    if (!next) return { steps, gap: v };
    steps.push([next.from, next.to]);
    v = next.to;
  }
  return { steps };
}

export function migrateState(
  env: WarPivotGridStateEnvelope,
  target = STATE_SCHEMA_VERSION,
): { envelope: WarPivotGridStateEnvelope; steps: [number, number][] } {
  const path = getMigrationPath(env.schemaVersion, target);
  if (path.gap !== undefined)
    throw new WarPivotGridStateError(
      'migration-gap',
      `No migration from schema version ${path.gap} towards ${target}.`,
    );
  let payload = clone(env.payload);
  for (const [f, t] of path.steps) {
    const m = migrations.get(`${f}>${t}`);
    if (m) payload = m.fn(clone(payload));
  }
  return {
    envelope: {
      ...env,
      schemaVersion: path.steps.length ? target : env.schemaVersion,
      payload,
    },
    steps: path.steps,
  };
}

// URL

export interface WarPivotGridUrlOptions {
  compression?: 'none' | 'minify' | 'deflate';
  maxLength?: number;
  slicePriority?: readonly WarPivotGridStateSlice[];
}

const b64 = (s: string): string => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64 = (s: string): string => {
  const pad =
    s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(pad);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

/** Removes empty arrays, objects, nulls and false flags (the defaults). */
export function minify(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(minify);
  if (v && typeof v === 'object') {
    const o: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      const m = minify(x);
      const empty =
        m === null ||
        m === undefined ||
        m === false ||
        (Array.isArray(m) && m.length === 0) ||
        (typeof m === 'object' &&
          !Array.isArray(m) &&
          Object.keys(m as object).length === 0);
      if (!empty) o[k] = m;
    }
    return o;
  }
  return v;
}

export function encodeState(
  payload: WarPivotGridStatePayload,
  o: WarPivotGridUrlOptions = {},
): { value: string; dropped: WarPivotGridStateSlice[] } {
  const mode = o.compression === 'none' ? 'none' : 'minify';
  const make = (p: WarPivotGridStatePayload) =>
    mode === 'none'
      ? `n.${b64(JSON.stringify(p))}`
      : `m.${b64(JSON.stringify(minify(p)))}`;
  let cur = { ...payload };
  let value = make(cur);
  const dropped: WarPivotGridStateSlice[] = [];
  if (o.maxLength !== undefined) {
    const order = [...(o.slicePriority ?? STATE_SLICES)];
    // The lowest priority (last) is dropped first.
    for (const s of order.reverse()) {
      if (value.length <= o.maxLength) break;
      if (cur[s] === undefined) continue;
      const { [s]: _gone, ...rest } = cur;
      void _gone;
      cur = rest;
      dropped.push(s);
      value = make(cur);
    }
  }
  return { value, dropped };
}

export function decodeState(value: string): WarPivotGridStatePayload {
  const at = value.indexOf('.');
  const mode = value.slice(0, at);
  if (mode !== 'n' && mode !== 'm' && mode !== 'z')
    throw new WarPivotGridStateError(
      'url-prefix',
      'The value has no compression marker.',
    );
  if (mode === 'z')
    throw new WarPivotGridStateError(
      'url-async',
      'Deflate values need fromUrlParamAsync.',
    );
  return JSON.parse(unb64(value.slice(at + 1))) as WarPivotGridStatePayload;
}

async function pipe(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart])
    .stream()
    .pipeThrough(
      stream as unknown as ReadableWritablePair<Uint8Array, Uint8Array>,
    );
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function encodeStateAsync(
  payload: WarPivotGridStatePayload,
  o: WarPivotGridUrlOptions = {},
): Promise<{ value: string; dropped: WarPivotGridStateSlice[] }> {
  if (o.compression !== 'deflate' || typeof CompressionStream === 'undefined')
    return encodeState(payload, o);
  const raw = new TextEncoder().encode(JSON.stringify(minify(payload)));
  const packed = await pipe(raw, new CompressionStream('deflate-raw'));
  let bin = '';
  for (const b of packed) bin += String.fromCharCode(b);
  const value = `z.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  const plain = encodeState(payload, { ...o, compression: 'minify' });
  return value.length < plain.value.length ? { value, dropped: [] } : plain;
}

export async function decodeStateAsync(
  value: string,
): Promise<WarPivotGridStatePayload> {
  if (!value.startsWith('z.')) return decodeState(value);
  const s = value.slice(2);
  const bin = atob(
    s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4),
  );
  const out = await pipe(
    Uint8Array.from(bin, (c) => c.charCodeAt(0)),
    new DecompressionStream('deflate-raw'),
  );
  return JSON.parse(new TextDecoder().decode(out)) as WarPivotGridStatePayload;
}

// history

export interface WarPivotGridHistoryOptions {
  enabled?: boolean;
  limit?: number;
  groupWindowMs?: number;
  shortcuts?: boolean;
  panel?: boolean;
}

export interface WarPivotGridHistoryEntry {
  label: string;
  reason: string;
  at: number;
  state?: WarPivotGridStatePayload;
}

export class StateHistory {
  private undoStack: {
    label: string;
    reason: string;
    at: number;
    state: WarPivotGridStatePayload;
  }[] = [];
  private redoStack: {
    label: string;
    reason: string;
    at: number;
    state: WarPivotGridStatePayload;
  }[] = [];
  private tx:
    | { label: string; state: WarPivotGridStatePayload; depth: number }
    | undefined;
  constructor(private opts: () => WarPivotGridHistoryOptions) {}
  get limit(): number {
    return this.opts().limit ?? 50;
  }
  get inTransaction(): boolean {
    return !!this.tx;
  }
  /** Records `before` as the state to return to. */
  record(
    before: WarPivotGridStatePayload,
    label: string,
    reason: string,
    now = Date.now(),
  ): void {
    if (this.tx) return;
    const win = this.opts().groupWindowMs ?? 0;
    const last = this.undoStack[this.undoStack.length - 1];
    this.redoStack = [];
    if (win > 0 && last && now - last.at <= win) {
      last.at = now;
      return;
    }
    this.undoStack.push({ label, reason, at: now, state: clone(before) });
    while (this.undoStack.length > this.limit) this.undoStack.shift();
  }
  begin(label: string, before: WarPivotGridStatePayload): void {
    if (this.tx) this.tx.depth++;
    else this.tx = { label, state: clone(before), depth: 1 };
  }
  commit(current: WarPivotGridStatePayload, now = Date.now()): void {
    if (!this.tx) return;
    if (--this.tx.depth > 0) return;
    const t = this.tx;
    this.tx = undefined;
    if (stable(current) !== stable(t.state)) {
      this.redoStack = [];
      this.undoStack.push({
        label: t.label,
        reason: 'transaction',
        at: now,
        state: t.state,
      });
      while (this.undoStack.length > this.limit) this.undoStack.shift();
    }
  }
  rollback(): WarPivotGridStatePayload | undefined {
    const t = this.tx;
    this.tx = undefined;
    return t?.state;
  }
  undo(
    current: WarPivotGridStatePayload,
  ): WarPivotGridStatePayload | undefined {
    const e = this.undoStack.pop();
    if (!e) return undefined;
    this.redoStack.push({ ...e, state: clone(current) });
    return e.state;
  }
  redo(
    current: WarPivotGridStatePayload,
  ): WarPivotGridStatePayload | undefined {
    const e = this.redoStack.pop();
    if (!e) return undefined;
    this.undoStack.push({ ...e, state: clone(current) });
    return e.state;
  }
  /** Moves to the entry at `index` of the undo stack in one step. */
  goTo(
    index: number,
    current: WarPivotGridStatePayload,
  ): WarPivotGridStatePayload | undefined {
    if (index < 0 || index >= this.undoStack.length) return undefined;
    let target: WarPivotGridStatePayload | undefined;
    let cur = current;
    while (this.undoStack.length > index) {
      const e = this.undoStack.pop();
      if (!e) break;
      this.redoStack.push({ ...e, state: clone(cur) });
      cur = e.state;
      target = e.state;
    }
    return target;
  }
  clear(): void {
    this.undoStack = [];
    this.redoStack = [];
  }
  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }
  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }
  get sizes(): { undo: number; redo: number } {
    return { undo: this.undoStack.length, redo: this.redoStack.length };
  }
  list(withState = false): WarPivotGridHistoryEntry[] {
    return this.undoStack.map((e) => ({
      label: e.label,
      reason: e.reason,
      at: e.at,
      ...(withState ? { state: clone(e.state) } : {}),
    }));
  }
}

// views

export interface WarPivotGridView {
  id: string;
  name: string;
  order: number;
  createdAt: string;
  updatedAt: string;
  state: WarPivotGridStateEnvelope;
}

export interface WarPivotGridViewBundle {
  schemaVersion: number;
  component: string;
  views: WarPivotGridView[];
}

let viewSeq = 0;
export const newViewId = (): string =>
  `v_${Date.now().toString(36)}${(viewSeq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export function sortViews(
  list: readonly WarPivotGridView[],
): WarPivotGridView[] {
  return [...list].sort(
    (a, b) => a.order - b.order || a.name.localeCompare(b.name),
  );
}

/** `View` then `View (2)`, `View (3)` among `taken`. */
export function uniqueName(name: string, taken: readonly string[]): string {
  if (!taken.includes(name)) return name;
  let n = 2;
  while (taken.includes(`${name} (${n})`)) n++;
  return `${name} (${n})`;
}

// summary

export interface WarPivotGridSummaryOptions {
  verbosity?: 'short' | 'full';
  format?: 'text' | 'structured';
  labels?: Readonly<Record<string, string>>;
  maxItems?: number;
}

export function describeState(
  payload: WarPivotGridStatePayload,
  o: WarPivotGridSummaryOptions = {},
): { slice: string; text: string }[] {
  const label = (f: string) => o.labels?.[f] ?? f;
  const short = o.verbosity === 'short';
  const max = o.maxItems ?? 3;
  const list = (items: string[]) =>
    short && items.length > max
      ? `${items.slice(0, max).join(', ')} and ${items.length - max} more`
      : items.join(', ');
  const out: { slice: string; text: string }[] = [];
  const f = payload.fields as
    | {
        rows?: unknown[];
        columns?: unknown[];
        values?: { field?: string; aggregate?: string }[];
      }
    | undefined;
  const name = (x: unknown) =>
    label(
      typeof x === 'string'
        ? x
        : String((x as { field?: string })?.field ?? ''),
    );
  if (f?.rows?.length)
    out.push({ slice: 'fields', text: `Rows: ${list(f.rows.map(name))}` });
  if (f?.columns?.length)
    out.push({
      slice: 'fields',
      text: `Columns: ${list(f.columns.map(name))}`,
    });
  if (f?.values?.length)
    out.push({
      slice: 'fields',
      text: `Values: ${list(f.values.map((v) => `${v.aggregate ?? 'sum'} of ${label(v.field ?? '')}`))}`,
    });
  const filters =
    (payload.filters as { filters?: Record<string, unknown> } | undefined)
      ?.filters ?? {};
  const fl = Object.keys(filters).map((k) => `${label(k)} filtered`);
  if (fl.length) out.push({ slice: 'filters', text: `Filters: ${list(fl)}` });
  const sorts =
    (
      payload.sorts as
        { fields?: Record<string, { order?: string }> } | undefined
    )?.fields ?? {};
  const sl = Object.entries(sorts).map(
    ([k, v]) =>
      `${label(k)} ${v?.order === 'desc' ? 'descending' : 'ascending'}`,
  );
  if (sl.length) out.push({ slice: 'sorts', text: `Sorted by ${list(sl)}` });
  return out;
}

export function summaryText(
  items: readonly { slice: string; text: string }[],
): string {
  return items.map((i) => i.text).join('. ');
}

/** Removes keys that could carry executable formatting from a payload. */
export function stripCustom(
  payload: WarPivotGridStatePayload,
): WarPivotGridStatePayload {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(walk);
    if (v && typeof v === 'object') {
      const o: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(v)) {
        if (k === 'formatter' || k === 'formatFunction' || k === 'render')
          continue;
        o[k] = walk(x);
      }
      return o;
    }
    return v;
  };
  return walk(payload) as WarPivotGridStatePayload;
}
