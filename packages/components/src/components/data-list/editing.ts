/**
 * Pure editing, history, reorder, transfer and sync helpers for WarDataList (area A07).
 * Nothing here touches the DOM.
 */

export type WarDataListValidationResult = string | null | undefined | false;
export type WarDataListValidator = (
  value: unknown,
  item: unknown,
  context: { signal: AbortSignal },
) => WarDataListValidationResult | Promise<WarDataListValidationResult>;
export type WarDataListValidators = Record<
  string,
  WarDataListValidator | WarDataListValidator[]
>;
export type WarDataListValidationErrors = Record<string, string>;

const asList = (
  validator: WarDataListValidator | WarDataListValidator[],
): WarDataListValidator[] =>
  Array.isArray(validator) ? validator : [validator];

export function readPath(item: unknown, path: string): unknown {
  let value: unknown = item;
  for (const part of path.split('.')) {
    if (value === null || typeof value !== 'object') return undefined;
    value = (value as Record<string, unknown>)[part];
  }
  return value;
}

export function writePath<T>(item: T, path: string, value: unknown): T {
  const parts = path.split('.');
  const copy = { ...(item as Record<string, unknown>) };
  let cursor = copy;
  for (let i = 0; i < parts.length - 1; i++) {
    const next = cursor[parts[i]!];
    cursor[parts[i]!] = { ...(next as Record<string, unknown> | undefined) };
    cursor = cursor[parts[i]!] as Record<string, unknown>;
  }
  cursor[parts[parts.length - 1]!] = value;
  return copy as T;
}

/** Runs only the synchronous part: promise-returning validators are skipped and reported. */
export function validateSync(
  item: unknown,
  validators: WarDataListValidators | undefined,
  fields?: string[],
): { errors: WarDataListValidationErrors; asyncFields: string[] } {
  const errors: WarDataListValidationErrors = {};
  const asyncFields: string[] = [];
  if (!validators) return { errors, asyncFields };
  const signal = new AbortController().signal;
  for (const [field, validator] of Object.entries(validators)) {
    if (fields && !fields.includes(field)) continue;
    for (const run of asList(validator)) {
      let outcome: ReturnType<WarDataListValidator>;
      try {
        outcome = run(readPath(item, field), item, { signal });
      } catch (error) {
        errors[field] =
          error instanceof Error ? error.message : 'Invalid value';
        break;
      }
      if (outcome instanceof Promise) {
        void outcome.catch(() => undefined);
        asyncFields.push(field);
        continue;
      }
      if (typeof outcome === 'string' && outcome) {
        errors[field] = outcome;
        break;
      }
    }
  }
  return { errors, asyncFields };
}

/** Runs every validator including asynchronous ones; aborts when the signal fires. */
export async function validateAll(
  item: unknown,
  validators: WarDataListValidators | undefined,
  signal: AbortSignal,
): Promise<WarDataListValidationErrors> {
  const errors: WarDataListValidationErrors = {};
  if (!validators) return errors;
  for (const [field, validator] of Object.entries(validators)) {
    for (const run of asList(validator)) {
      if (signal.aborted) return errors;
      try {
        const outcome = await run(readPath(item, field), item, { signal });
        if (signal.aborted) return errors;
        if (typeof outcome === 'string' && outcome) {
          errors[field] = outcome;
          break;
        }
      } catch (error) {
        if (signal.aborted) return errors;
        errors[field] =
          error instanceof Error ? error.message : 'Invalid value';
        break;
      }
    }
  }
  return errors;
}

export const required =
  (message = 'Required'): WarDataListValidator =>
  (value) =>
    value === undefined || value === null || String(value).trim() === ''
      ? message
      : undefined;

// ------------------------------------------------------------------ arrays

export function moveInArray<T>(
  items: readonly T[],
  from: number,
  to: number,
): T[] {
  const copy = [...items];
  if (from < 0 || from >= copy.length) return copy;
  const target = Math.min(Math.max(0, to), copy.length - 1);
  const [moved] = copy.splice(from, 1);
  copy.splice(target, 0, moved!);
  return copy;
}

/** Moves several indexes together, keeping their relative order, to a drop slot in the original list. */
export function moveMany<T>(
  items: readonly T[],
  indexes: readonly number[],
  slot: number,
): T[] {
  const sorted = [...new Set(indexes)]
    .filter((i) => i >= 0 && i < items.length)
    .sort((a, b) => a - b);
  if (!sorted.length) return [...items];
  const moving = sorted.map((i) => items[i]!);
  const before = sorted.filter((i) => i < slot).length;
  const rest = items.filter((_, i) => !sorted.includes(i));
  const at = Math.min(rest.length, Math.max(0, slot - before));
  rest.splice(at, 0, ...moving);
  return rest;
}

export function insertAt<T>(items: readonly T[], index: number, value: T): T[] {
  const copy = [...items];
  copy.splice(Math.min(Math.max(0, index), copy.length), 0, value);
  return copy;
}

export function removeAt<T>(
  items: readonly T[],
  indexes: readonly number[],
): T[] {
  const drop = new Set(indexes);
  return items.filter((_, i) => !drop.has(i));
}

// ----------------------------------------------------------------- history

export interface WarDataListHistoryEntry {
  label: string;
  undo: () => void;
  redo: () => void;
}

export class WarDataListHistory {
  private past: WarDataListHistoryEntry[] = [];
  private future: WarDataListHistoryEntry[] = [];
  private group?: WarDataListHistoryEntry[];
  private groupLabel = '';
  limit: number;
  constructor(limit = 100) {
    this.limit = limit;
  }
  get canUndo(): boolean {
    return this.past.length > 0;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }
  get undoLabel(): string | undefined {
    return this.past[this.past.length - 1]?.label;
  }
  get redoLabel(): string | undefined {
    return this.future[this.future.length - 1]?.label;
  }
  get size(): number {
    return this.past.length;
  }
  begin(label = 'Transaction'): void {
    if (this.group) return;
    this.group = [];
    this.groupLabel = label;
  }
  end(): void {
    const group = this.group;
    this.group = undefined;
    if (!group?.length) return;
    this.push({
      label: this.groupLabel,
      undo: () => [...group].reverse().forEach((entry) => entry.undo()),
      redo: () => group.forEach((entry) => entry.redo()),
    });
  }
  push(entry: WarDataListHistoryEntry): void {
    if (this.group) {
      this.group.push(entry);
      return;
    }
    this.past.push(entry);
    this.future = [];
    if (this.limit > 0 && this.past.length > this.limit)
      this.past.splice(0, this.past.length - this.limit);
  }
  undo(): WarDataListHistoryEntry | undefined {
    const entry = this.past.pop();
    if (!entry) return undefined;
    entry.undo();
    this.future.push(entry);
    return entry;
  }
  redo(): WarDataListHistoryEntry | undefined {
    const entry = this.future.pop();
    if (!entry) return undefined;
    entry.redo();
    this.past.push(entry);
    return entry;
  }
  clear(): void {
    this.past = [];
    this.future = [];
    this.group = undefined;
  }
}

// ------------------------------------------------------------- dirty / diff

export interface WarDataListChangeSet<T = unknown> {
  added: { key: string | number; item: T; index: number }[];
  updated: { key: string | number; item: T; original: T; fields: string[] }[];
  removed: { key: string | number; item: T }[];
  moved: { key: string | number; from: number; to: number }[];
}

function changedFields(a: unknown, b: unknown): string[] {
  const left = (a ?? {}) as Record<string, unknown>;
  const right = (b ?? {}) as Record<string, unknown>;
  const names = new Set([...Object.keys(left), ...Object.keys(right)]);
  return [...names].filter(
    (name) => JSON.stringify(left[name]) !== JSON.stringify(right[name]),
  );
}

export function diffItems<T>(
  original: readonly T[],
  current: readonly T[],
  getKey: (item: T, index: number) => string | number,
): WarDataListChangeSet<T> {
  const before = new Map(
    original.map((item, i) => [getKey(item, i), { item, index: i }]),
  );
  const set: WarDataListChangeSet<T> = {
    added: [],
    updated: [],
    removed: [],
    moved: [],
  };
  const seen = new Set<string | number>();
  const survivors: (string | number)[] = [];
  current.forEach((item, index) => {
    const key = getKey(item, index);
    seen.add(key);
    const old = before.get(key);
    if (!old) {
      set.added.push({ key, item, index });
      return;
    }
    survivors.push(key);
    const fields = changedFields(old.item, item);
    if (fields.length)
      set.updated.push({ key, item, original: old.item, fields });
  });
  for (const [key, old] of before)
    if (!seen.has(key)) set.removed.push({ key, item: old.item });
  const baseline = original
    .map((item, i) => getKey(item, i))
    .filter((key) => seen.has(key));
  survivors.forEach((key, to) => {
    const from = baseline.indexOf(key);
    if (from !== to) set.moved.push({ key, from, to });
  });
  return set;
}

export function isDirtySet(set: WarDataListChangeSet): boolean {
  return !!(
    set.added.length ||
    set.updated.length ||
    set.removed.length ||
    set.moved.length
  );
}

// ---------------------------------------------------------------- conflicts

export interface WarDataListConflict<T = unknown> {
  key: string | number;
  local: T;
  server: T;
  localVersion: unknown;
  serverVersion: unknown;
}

export function detectConflict<T>(
  key: string | number,
  local: T,
  server: T,
  versionField: string,
): WarDataListConflict<T> | undefined {
  const localVersion = readPath(local, versionField);
  const serverVersion = readPath(server, versionField);
  if (serverVersion === undefined || localVersion === serverVersion)
    return undefined;
  return { key, local, server, localVersion, serverVersion };
}

export type WarDataListConflictResolution =
  'keep-local' | 'keep-server' | 'merge' | unknown;

export function resolveConflict<T>(
  conflict: WarDataListConflict<T>,
  resolution: 'keep-local' | 'keep-server' | 'merge' | T,
  versionField: string,
): T {
  if (resolution === 'keep-server') return conflict.server;
  if (resolution === 'keep-local')
    return writePath(conflict.local, versionField, conflict.serverVersion);
  if (resolution === 'merge') {
    const merged = { ...(conflict.server as Record<string, unknown>) };
    for (const field of changedFields(conflict.local, conflict.server))
      if (field !== versionField)
        merged[field] = (conflict.local as Record<string, unknown>)[field];
    merged[versionField] = conflict.serverVersion;
    return merged as T;
  }
  return resolution;
}

// ------------------------------------------------------------ drag and drop

export interface WarDataListRect {
  top: number;
  bottom: number;
  left?: number;
  right?: number;
}

export interface WarDataListDropTarget {
  /** Slot in the visible list, 0..length. */
  index: number;
  position: 'before' | 'after';
  overIndex: number;
}

/** Slot under a vertical pointer position; null when the list is empty. */
export function dropSlot(
  pointerY: number,
  rects: readonly WarDataListRect[],
): WarDataListDropTarget | null {
  if (!rects.length) return null;
  for (let i = 0; i < rects.length; i++) {
    const rect = rects[i]!;
    if (pointerY < rect.top)
      return { index: i, position: 'before', overIndex: i };
    if (pointerY <= rect.bottom) {
      const before = pointerY < (rect.top + rect.bottom) / 2;
      return {
        index: before ? i : i + 1,
        position: before ? 'before' : 'after',
        overIndex: i,
      };
    }
  }
  return {
    index: rects.length,
    position: 'after',
    overIndex: rects.length - 1,
  };
}

/** Index the dragged item ends at after removal and reinsertion into `slot`. */
export function destinationIndex(from: number, slot: number): number {
  return slot > from ? slot - 1 : slot;
}

export interface WarDataListDropRules<T> {
  canDrop?: (context: {
    items: T[];
    target: number;
    sourceGroup?: string;
  }) => boolean | string;
  maxItems?: number;
  acceptGroups?: string[];
  currentCount: number;
}

export type WarDataListDropVerdict =
  | { allowed: true }
  | { allowed: false; reason: 'group' | 'max' | 'rule'; message?: string };

export function evaluateDrop<T>(
  items: T[],
  target: number,
  rules: WarDataListDropRules<T>,
  sourceGroup?: string,
  internal = false,
): WarDataListDropVerdict {
  if (
    rules.acceptGroups &&
    sourceGroup !== undefined &&
    !rules.acceptGroups.includes(sourceGroup)
  )
    return { allowed: false, reason: 'group' };
  if (
    !internal &&
    rules.maxItems !== undefined &&
    rules.currentCount + items.length > rules.maxItems
  )
    return { allowed: false, reason: 'max' };
  if (rules.canDrop) {
    const verdict = rules.canDrop({ items, target, sourceGroup });
    if (verdict === false) return { allowed: false, reason: 'rule' };
    if (typeof verdict === 'string')
      return { allowed: false, reason: 'rule', message: verdict };
  }
  return { allowed: true };
}

/** Scroll velocity near an edge of the container: negative up, positive down. */
export function autoScrollDelta(
  pointerY: number,
  rect: { top: number; bottom: number },
  edge = 48,
  maxSpeed = 20,
): number {
  if (pointerY < rect.top + edge) {
    const ratio = Math.min(1, (rect.top + edge - pointerY) / edge);
    return -Math.round(maxSpeed * ratio);
  }
  if (pointerY > rect.bottom - edge) {
    const ratio = Math.min(1, (pointerY - (rect.bottom - edge)) / edge);
    return Math.round(maxSpeed * ratio);
  }
  return 0;
}

/** Moves keys between two lists, honouring a transform and maxItems; the source is left untouched when rejected. */
export function transferItems<T>(
  source: readonly T[],
  target: readonly T[],
  keys: readonly (string | number)[],
  getKey: (item: T, index: number) => string | number,
  options: {
    at?: number;
    transform?: (item: T) => T;
    maxItems?: number;
    copy?: boolean;
  } = {},
): { source: T[]; target: T[]; moved: T[]; rejected: T[] } {
  const wanted = new Set(keys);
  const picked = source.filter((item, i) => wanted.has(getKey(item, i)));
  const room =
    options.maxItems === undefined
      ? picked.length
      : Math.max(0, options.maxItems - target.length);
  const accepted = picked.slice(0, room);
  const rejected = picked.slice(room);
  const accept = new Set(accepted);
  const moved = accepted.map((item) =>
    options.transform ? options.transform(item) : item,
  );
  const nextTarget = [...target];
  nextTarget.splice(options.at ?? nextTarget.length, 0, ...moved);
  return {
    source: options.copy
      ? [...source]
      : source.filter((item) => !accept.has(item)),
    target: nextTarget,
    moved,
    rejected,
  };
}

export function parseExternalDrop<T>(
  data: { types: readonly string[]; getData(type: string): string },
  parser?: (data: {
    types: readonly string[];
    getData(type: string): string;
  }) => T[] | null | undefined,
): T[] {
  try {
    if (parser) return parser(data) ?? [];
    if (data.types.includes('application/json')) {
      const parsed: unknown = JSON.parse(data.getData('application/json'));
      return (Array.isArray(parsed) ? parsed : [parsed]) as T[];
    }
    if (data.types.includes('text/plain'))
      return data
        .getData('text/plain')
        .split(/\r?\n/)
        .filter(Boolean)
        .map((text) => ({ name: text }) as unknown as T);
  } catch {
    /* malformed payloads are ignored */
  }
  return [];
}

export function exportItems(
  items: readonly unknown[],
  format: 'json' | 'text' | 'csv',
  textField = 'name',
): string {
  if (format === 'json') return JSON.stringify(items);
  if (format === 'text')
    return items
      .map((item) => String(readPath(item, textField) ?? ''))
      .join('\n');
  const names = [
    ...new Set(items.flatMap((item) => Object.keys((item ?? {}) as object))),
  ];
  const cell = (value: unknown) =>
    `"${String(value ?? '').replace(/"/g, '""')}"`;
  return [
    names.join(','),
    ...items.map((item) => names.map((n) => cell(readPath(item, n))).join(',')),
  ].join('\n');
}
