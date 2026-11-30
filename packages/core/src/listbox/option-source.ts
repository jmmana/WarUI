import { getPath } from './options.js';

export type OptionDiagnosticCode =
  | 'missing-text'
  | 'missing-value'
  | 'duplicate-value'
  | 'factory-error'
  | 'normalize-error'
  | 'unsupported-input';

export interface OptionDiagnostic {
  code: OptionDiagnosticCode;
  index: number;
  message: string;
}

/** Anything that can hold options: arrays, Sets, Maps (value to label), iterators, generators. */
export type OptionInput<T> =
  readonly T[] | Iterable<T> | ReadonlyMap<unknown, unknown> | null | undefined;

/**
 * Turns any iterable input into an array. A `Map` becomes `{ value, label }` entries. A
 * one-shot iterator is read once, so the result is a stable snapshot. `null` and `undefined`
 * are an empty list.
 */
export function toOptionArray<T>(
  input: OptionInput<T>,
  onDiagnostic?: (d: OptionDiagnostic) => void,
): T[] {
  if (input === null || input === undefined) return [];
  if (Array.isArray(input)) return [...(input as readonly T[])];
  if (input instanceof Map) {
    const entries: { value: unknown; label: string }[] = [];
    (input as ReadonlyMap<unknown, unknown>).forEach((label, value) => {
      entries.push({
        value,
        label: typeof label === 'string' ? label : String(label),
      });
    });
    return entries as unknown as T[];
  }
  if (typeof (input as Iterable<T>)[Symbol.iterator] === 'function') {
    return Array.from(input as Iterable<T>);
  }
  onDiagnostic?.({
    code: 'unsupported-input',
    index: -1,
    message: 'Options must be an array or an iterable.',
  });
  return [];
}

export interface NormalizeOptionsConfig<T, R = T> {
  /** Builds an option item from raw data. A throw skips that entry and reports a diagnostic. */
  factory?: (raw: unknown, index: number) => R;
  /** Last chance to adjust or drop (`null`) an item. */
  normalize?: (item: R, index: number) => R | null | undefined;
  /** Field path checked for the label, to report `missing-text`. */
  textField?: string;
  valueField?: string;
  /** Reports repeated values. Does not remove them. */
  detectDuplicates?: boolean;
  onDiagnostic?: (d: OptionDiagnostic) => void;
}

/**
 * Runs the factory and the normalization hook over raw data. Failures never break the list:
 * the bad entry is skipped and a diagnostic with a stable code is reported.
 */
export function normalizeOptions<T, R = T>(
  raw: readonly T[],
  config: NormalizeOptionsConfig<T, R> = {},
): R[] {
  const out: R[] = [];
  const seen = new Set<unknown>();
  raw.forEach((entry, index) => {
    let item: R;
    try {
      item = config.factory
        ? config.factory(entry, index)
        : (entry as unknown as R);
    } catch (error) {
      config.onDiagnostic?.({
        code: 'factory-error',
        index,
        message:
          error instanceof Error ? error.message : 'The option factory failed.',
      });
      return;
    }
    if (config.normalize) {
      try {
        const adjusted = config.normalize(item, index);
        if (adjusted === null || adjusted === undefined) return;
        item = adjusted;
      } catch (error) {
        config.onDiagnostic?.({
          code: 'normalize-error',
          index,
          message:
            error instanceof Error
              ? error.message
              : 'The normalize hook failed.',
        });
        return;
      }
    }
    if (config.textField && typeof item === 'object' && item !== null) {
      const text = getPath(item, config.textField);
      if (text === undefined || text === null || text === '') {
        config.onDiagnostic?.({
          code: 'missing-text',
          index,
          message: `Option ${index} has no "${config.textField}".`,
        });
      }
    }
    if (config.valueField && typeof item === 'object' && item !== null) {
      const value = getPath(item, config.valueField);
      if (value === undefined) {
        config.onDiagnostic?.({
          code: 'missing-value',
          index,
          message: `Option ${index} has no "${config.valueField}".`,
        });
      } else if (config.detectDuplicates) {
        if (seen.has(value)) {
          config.onDiagnostic?.({
            code: 'duplicate-value',
            index,
            message: `Option ${index} repeats a value.`,
          });
        }
        seen.add(value);
      }
    }
    out.push(item);
  });
  return out;
}

export interface MergeResult<T> {
  items: T[];
  added: T[];
  updated: T[];
}

/**
 * Appends incoming items to an existing list, merging by identity: an item whose key already
 * exists replaces the old one in place (keeping its position); new items go to the end. Items
 * whose reference did not change keep it.
 */
export function mergeOptions<T>(
  existing: readonly T[],
  incoming: readonly T[],
  key: string | ((item: T) => unknown),
): MergeResult<T> {
  const keyOf = (item: T): unknown =>
    typeof key === 'function' ? key(item) : getPath(item, key);
  const items = [...existing];
  const position = new Map<unknown, number>();
  items.forEach((item, i) => position.set(keyOf(item), i));
  const added: T[] = [];
  const updated: T[] = [];
  for (const item of incoming) {
    const k = keyOf(item);
    const at = position.get(k);
    if (at === undefined) {
      position.set(k, items.length);
      items.push(item);
      added.push(item);
    } else if (items[at] !== item) {
      items[at] = item;
      updated.push(item);
    }
  }
  return { items, added, updated };
}

export interface GroupDefinition {
  id: string;
  label?: string;
  description?: string;
  /** Lower numbers first. Default: order of definition. */
  order?: number;
  disabled?: boolean;
  /** Free data handed to templates. */
  meta?: Record<string, unknown>;
}

export interface ResolvedGroup extends GroupDefinition {
  label: string;
  /** Not defined by the app: created from the data. */
  implicit: boolean;
  count: number;
}

/**
 * Resolves group metadata for options grouped by a field: defined groups come first (ordered),
 * groups found only in the data follow in order of appearance, groups with no options are
 * dropped unless `keepEmpty`.
 */
export function resolveGroups<T>(
  items: readonly T[],
  groupField: string | ((item: T) => string | null | undefined),
  definitions: readonly GroupDefinition[] = [],
  keepEmpty = false,
): ResolvedGroup[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const raw =
      typeof groupField === 'function'
        ? groupField(item)
        : getPath(item, groupField);
    if (raw === undefined || raw === null || raw === '') continue;
    const id =
      typeof raw === 'string'
        ? raw
        : typeof raw === 'number'
          ? String(raw)
          : '';
    if (id === '') continue;
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const defined = definitions.map((d, i) => ({ d, i }));
  defined.sort((a, b) => (a.d.order ?? a.i) - (b.d.order ?? b.i) || a.i - b.i);
  const result: ResolvedGroup[] = defined
    .filter(({ d }) => keepEmpty || (counts.get(d.id) ?? 0) > 0)
    .map(({ d }) => ({
      ...d,
      label: d.label ?? d.id,
      implicit: false,
      count: counts.get(d.id) ?? 0,
    }));
  for (const [id, count] of counts) {
    if (!definitions.some((d) => d.id === id))
      result.push({ id, label: id, implicit: true, count });
  }
  return result;
}

export type LazyState = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Loads options the first time the list opens, not when the component is created. Concurrent
 * opens share one request; a failed load can be retried by opening again or calling `retry()`.
 */
export class LazyOptions<T> {
  private currentState: LazyState = 'idle';
  private items: readonly T[] = [];
  private failure: unknown;
  private controller: AbortController | undefined;
  private listeners = new Set<() => void>();

  constructor(
    private readonly load: (signal: AbortSignal) => Promise<readonly T[]>,
  ) {}

  get state(): LazyState {
    return this.currentState;
  }

  get options(): readonly T[] {
    return this.items;
  }

  get error(): unknown {
    return this.failure;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Call when the list opens. Starts loading once; does nothing if loaded or loading. */
  open(): void {
    if (this.currentState === 'idle' || this.currentState === 'error')
      this.start();
  }

  retry(): void {
    if (this.currentState !== 'loading') this.start();
  }

  /** Forget loaded options; the next `open()` loads again. */
  reset(): void {
    this.cancel();
    this.items = [];
    this.set('idle');
  }

  cancel(): void {
    this.controller?.abort();
    this.controller = undefined;
    if (this.currentState === 'loading') this.set('idle');
  }

  private start(): void {
    const controller = new AbortController();
    this.controller = controller;
    this.failure = undefined;
    this.set('loading');
    this.load(controller.signal).then(
      (items) => {
        if (controller.signal.aborted) return;
        this.items = items;
        this.set('ready');
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        this.failure = error;
        this.set('error');
      },
    );
  }

  private set(state: LazyState): void {
    this.currentState = state;
    for (const l of this.listeners) l();
  }
}
