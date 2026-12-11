import { getPath } from './options.js';
import { isDevelopment } from './dev.js';

export type MultiChangeReason =
  | 'select'
  | 'deselect'
  | 'clear'
  | 'selectAll'
  | 'reorder'
  | 'reset'
  | 'create'
  | 'backspace'
  | 'orphan'
  | 'api';

export interface MultiChange<T> {
  value: readonly T[];
  previousValue: readonly T[];
  added: readonly T[];
  removed: readonly T[];
  reason: MultiChangeReason;
}

export interface MultiBeforeChange<T> extends MultiChange<T> {
  /** Cancels the change, same as returning `false`. */
  preventDefault(): void;
}

export type MultiSerializeMode = 'multiple' | 'delimited' | 'json';

export interface MultiValueConfig<T> {
  /** Controlled value. `undefined` means uncontrolled. Locked after construction. */
  value?: readonly T[] | null;
  defaultValue?: readonly T[] | null;
  /** Identity of a value: a field path or function for object values. */
  valueKey?: string | ((value: T) => unknown);
  /** Overrides `valueKey`. */
  compareWith?: (a: T, b: T) => boolean;
  /** What an empty selection reports: `[]` (default) or `null`. */
  emptyValue?: 'array' | 'null';
  maxSelected?: number;
  minSelected?: number;
  /** `insertion` (default) appends; `options` sorts by `optionOrder`. */
  selectionOrder?: 'insertion' | 'options';
  /** Position of a value in the options (needed for `selectionOrder: 'options'`). */
  optionOrder?: (value: T) => number | undefined;
  reorderable?: boolean;
  /** `disallow` (default) removes repeats; `allow` keeps them, each with its own instance id. */
  duplicates?: 'disallow' | 'allow';
  /** What to do with values missing from the options: keep (default), drop, or only flag. */
  orphans?: 'keep' | 'drop' | 'flag';
  /** Values the user cannot remove. */
  locked?: readonly T[] | ((value: T) => boolean);
  /** Veto or rewrite a change: `false` cancels, an array replaces the proposed value. */
  beforeChange?: (
    change: MultiBeforeChange<T>,
  ) => boolean | readonly T[] | void;
  onChange?: (change: MultiChange<T>) => void;
  onLimitReached?: (detail: {
    kind: 'max' | 'min';
    limit: number;
    attempted: readonly T[];
  }) => void;
  onReorder?: (detail: { from: number; to: number }) => void;
  onUnknownValue?: (value: T) => void;
  onReset?: () => void;
  onParseError?: (detail: { input: string; error: unknown }) => void;
  /** Form value encoding. Default `multiple`. */
  serializeMode?: MultiSerializeMode;
  delimiter?: string;
  serialize?: (value: T) => string;
  parse?: (text: string) => T;
  onWarn?: (message: string) => void;
}

export interface MultiInstance<T> {
  /** Unique even for duplicated values. */
  id: string;
  value: T;
}

const EMPTY: readonly never[] = Object.freeze([]);

/**
 * The value contract of a multi-select: controlled/uncontrolled, limits, ordering, duplicates,
 * locked values, orphan handling, veto, rich change events and form serialization. Emitted
 * arrays are new frozen copies; unchanged reads return the same reference.
 */
export class MultiValueModel<T> {
  private config: MultiValueConfig<T>;
  private readonly controlled: boolean;
  private internal: readonly T[];
  private incoming: readonly T[] | undefined;
  private cached: readonly T[] = EMPTY;
  private cachedSource: readonly T[] | undefined;
  private ids = new WeakMap<object, string>();
  private counter = 0;
  private warned = new Set<string>();
  private labels = new Map<unknown, string>();
  private reported = new Set<unknown>();
  private orphanSet = new Set<unknown>();
  private lastRawControlled: readonly T[] | null | undefined;

  constructor(config: MultiValueConfig<T> = {}) {
    this.config = config;
    this.controlled = config.value !== undefined;
    const start = this.controlled ? config.value : config.defaultValue;
    this.internal = this.normalize(start ?? []);
    this.lastRawControlled = config.value;
    if (this.controlled && this.limitExceeded(this.internal)) {
      this.warn(
        'over-max',
        'The controlled value exceeds maxSelected; it is rendered as is.',
      );
    }
  }

  get isControlled(): boolean {
    return this.controlled;
  }

  /** Current selection, deduplicated per policy, as a frozen array. Same reference if unchanged. */
  get values(): readonly T[] {
    const source = this.controlled
      ? (this.incoming ?? this.internal)
      : this.internal;
    if (source === this.cachedSource) return this.cached;
    this.cachedSource = source;
    this.cached = Object.freeze(this.normalize(source));
    return this.cached;
  }

  /** The value as the form or parent should see it, honoring `emptyValue`. */
  get output(): readonly T[] | null {
    const v = this.values;
    return v.length === 0 && this.config.emptyValue === 'null' ? null : v;
  }

  /** The configured maximum, if any. */
  get maxSelected(): number | undefined {
    return this.config.maxSelected;
  }

  get size(): number {
    return this.values.length;
  }

  /** Entries with a unique id each, also for duplicated values. */
  get instances(): readonly MultiInstance<T>[] {
    return this.values.map((value, index) => ({
      id: this.instanceId(value, index),
      value,
    }));
  }

  update(config: Partial<MultiValueConfig<T>>): void {
    if ('value' in config) {
      const wasControlled = this.controlled;
      const nowControlled = config.value !== undefined;
      if (wasControlled !== nowControlled) {
        this.warn(
          'mode-switch',
          `The component switched between controlled and uncontrolled; it keeps its last value.`,
        );
        const { value: _ignored, ...rest } = config;
        void _ignored;
        this.config = { ...this.config, ...rest };
        return;
      }
      if (nowControlled) {
        this.incoming = this.normalize(config.value ?? []);
        this.lastRawControlled = config.value;
        if (this.limitExceeded(this.incoming)) {
          this.warn(
            'over-max',
            'The controlled value exceeds maxSelected; it is rendered as is.',
          );
        }
      }
    }
    this.config = { ...this.config, ...config };
  }

  has(value: T): boolean {
    return this.values.some((v) => this.same(v, value));
  }

  isLocked(value: T): boolean {
    const { locked } = this.config;
    if (!locked) return false;
    return typeof locked === 'function'
      ? locked(value)
      : locked.some((l) => this.same(l, value));
  }

  /** At the maximum: unselected options should be disabled (block mode). */
  get atMax(): boolean {
    const max = this.config.maxSelected;
    return max !== undefined && this.values.length >= max;
  }

  select(value: T, reason: MultiChangeReason = 'select'): boolean {
    if (this.has(value) && this.config.duplicates !== 'allow') return false;
    return this.commit([...this.values, value], reason, true);
  }

  selectMany(
    values: readonly T[],
    reason: MultiChangeReason = 'selectAll',
  ): boolean {
    const next = [...this.values];
    for (const value of values) {
      if (
        !next.some((v) => this.same(v, value)) ||
        this.config.duplicates === 'allow'
      )
        next.push(value);
    }
    return this.commit(next, reason, true);
  }

  /** Removes the first matching value (or the instance with this id). */
  deselect(
    target: T | string,
    reason: MultiChangeReason = 'deselect',
  ): boolean {
    const list = this.values;
    let index = -1;
    if (
      typeof target === 'string' &&
      this.instances.some((i) => i.id === target)
    ) {
      index = this.instances.findIndex((i) => i.id === target);
    } else index = list.findIndex((v) => this.same(v, target as T));
    const found = list[index];
    if (index === -1 || found === undefined) return false;
    if (this.isLocked(found)) return false;
    return this.commit(
      list.filter((_, i) => i !== index),
      reason,
      true,
    );
  }

  toggle(value: T): boolean {
    return this.has(value) ? this.deselect(value) : this.select(value);
  }

  /** Clears everything except locked values. */
  clear(): boolean {
    const keep = this.values.filter((v) => this.isLocked(v));
    return this.commit(keep, 'clear', true);
  }

  /** Programmatic replacement. Locked values stay unless `force` is set. */
  setValue(
    values: readonly T[],
    options: { force?: boolean; reason?: MultiChangeReason } = {},
  ): boolean {
    let next = [...values];
    if (!options.force) {
      const missing = this.values.filter(
        (l) => this.isLocked(l) && !next.some((v) => this.same(v, l)),
      );
      next = [...missing, ...next];
    }
    return this.commit(next, options.reason ?? 'api', !options.force);
  }

  /** Moves a value from one position to another (insertion order only). */
  reorder(from: number, to: number): boolean {
    if (this.config.selectionOrder === 'options') {
      this.warn(
        'reorder-order',
        "reorderable is ignored when selectionOrder is 'options'.",
      );
      return false;
    }
    if (this.config.reorderable === false) return false;
    const list = [...this.values];
    if (
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= list.length ||
      to >= list.length
    )
      return false;
    const [moved] = list.splice(from, 1);
    if (moved === undefined) return false;
    list.splice(to, 0, moved);
    const applied = this.commit(list, 'reorder', false);
    if (applied) this.config.onReorder?.({ from, to });
    return applied;
  }

  /** Restores `defaultValue`. */
  reset(): void {
    const target = this.normalize(this.config.defaultValue ?? []);
    this.commit(target, 'reset', false);
    this.config.onReset?.();
  }

  /** Remembers a label so a chip can still be shown when the option is no longer loaded. */
  rememberLabel(value: T, label: string): void {
    this.labels.set(this.keyOf(value), label);
  }

  labelOf(value: T): string | undefined {
    return this.labels.get(this.keyOf(value));
  }

  /**
   * Applies the orphan policy against the values the options currently contain. `drop` removes
   * orphans with one change; every orphan is reported once through `onUnknownValue`.
   */
  resolveOrphans(known: readonly T[]): readonly T[] {
    const orphans = this.values.filter(
      (v) => !known.some((k) => this.same(k, v)),
    );
    this.orphanSet = new Set(orphans.map((o) => this.keyOf(o)));
    for (const orphan of orphans) {
      const key = this.keyOf(orphan);
      if (!this.reported.has(key)) {
        this.reported.add(key);
        this.config.onUnknownValue?.(orphan);
      }
    }
    if (this.config.orphans === 'drop' && orphans.length > 0) {
      this.commit(
        this.values.filter((v) => !orphans.some((o) => this.same(o, v))),
        'orphan',
        false,
      );
    }
    return orphans;
  }

  isOrphan(value: T): boolean {
    return this.orphanSet.has(this.keyOf(value));
  }

  /** Form entries for `name`, per `serializeMode`. */
  formEntries(name: string): [string, string][] {
    const texts = this.values.map((v) => this.toText(v));
    switch (this.config.serializeMode ?? 'multiple') {
      case 'delimited':
        return texts.length === 0
          ? []
          : [[name, texts.join(this.config.delimiter ?? ',')]];
      case 'json':
        return [[name, JSON.stringify(texts)]];
      default:
        return texts.map((t) => [name, t]);
    }
  }

  /** The serialized value for read-only consumers. */
  get serializedValue(): string {
    const entries = this.formEntries('v');
    return this.config.serializeMode === 'multiple' ||
      !this.config.serializeMode
      ? JSON.stringify(entries.map((e) => e[1]))
      : (entries[0]?.[1] ?? '');
  }

  /**
   * Parses serialized form text back into values. A failure leaves the value unchanged.
   * Returns `undefined` on failure.
   */
  parseValue(input: string | readonly string[]): readonly T[] | undefined {
    const parse = this.config.parse;
    try {
      let parts: readonly string[];
      if (typeof input !== 'string') parts = input;
      else if (this.config.serializeMode === 'json')
        parts = JSON.parse(input) as string[];
      else if (this.config.serializeMode === 'delimited') {
        parts = input === '' ? [] : input.split(this.config.delimiter ?? ',');
      } else parts = [input];
      return parts.map((p) => (parse ? parse(p) : (p as unknown as T)));
    } catch (error) {
      this.config.onParseError?.({ input: String(input), error });
      return undefined;
    }
  }

  private toText(value: T): string {
    if (this.config.serialize) return this.config.serialize(value);
    const key = this.keyOf(value);
    return typeof key === 'string' ||
      typeof key === 'number' ||
      typeof key === 'boolean'
      ? String(key)
      : JSON.stringify(key);
  }

  private keyOf(value: T): unknown {
    const { valueKey } = this.config;
    if (valueKey === undefined) return value;
    return typeof valueKey === 'function'
      ? valueKey(value)
      : getPath(value, valueKey);
  }

  private same(a: T, b: T): boolean {
    if (this.config.compareWith) return this.config.compareWith(a, b);
    return Object.is(this.keyOf(a), this.keyOf(b));
  }

  private normalize(values: readonly T[]): readonly T[] {
    let list = [...values];
    if (this.config.duplicates !== 'allow') {
      if (this.config.compareWith) {
        list = list.filter(
          (v, i) => list.findIndex((o) => this.same(o, v)) === i,
        );
      } else {
        const seen = new Set<unknown>();
        list = list.filter((v) => {
          const k = this.keyOf(v);
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
      }
    }
    if (this.config.selectionOrder === 'options' && this.config.optionOrder) {
      const order = this.config.optionOrder;
      list = list
        .map((v, i) => ({ v, i, o: order(v) }))
        .sort(
          (a, b) =>
            (a.o ?? Number.MAX_SAFE_INTEGER) -
              (b.o ?? Number.MAX_SAFE_INTEGER) || a.i - b.i,
        )
        .map((e) => e.v);
    }
    return list;
  }

  private instanceId(value: T, index: number): string {
    const base = this.keyOf(value);
    const text =
      typeof base === 'string' ||
      typeof base === 'number' ||
      typeof base === 'boolean'
        ? String(base)
        : this.objectId(base);
    const earlier = this.values
      .slice(0, index)
      .filter((v) => this.same(v, value)).length;
    return earlier === 0 ? text : `${text}#${earlier + 1}`;
  }

  private objectId(value: unknown): string {
    if (typeof value !== 'object' || value === null) return String(value);
    let id = this.ids.get(value);
    if (!id) {
      id = `o${++this.counter}`;
      this.ids.set(value, id);
    }
    return id;
  }

  private limitExceeded(list: readonly T[]): boolean {
    const max = this.config.maxSelected;
    return max !== undefined && list.length > max;
  }

  private commit(
    proposed: readonly T[],
    reason: MultiChangeReason,
    userAction: boolean,
  ): boolean {
    let next = this.normalize(proposed);
    const previous = this.values;
    const { maxSelected: max, minSelected: min } = this.config;
    if (
      userAction &&
      max !== undefined &&
      next.length > max &&
      next.length > previous.length
    ) {
      this.config.onLimitReached?.({
        kind: 'max',
        limit: max,
        attempted: next,
      });
      return false;
    }
    if (
      userAction &&
      min !== undefined &&
      next.length < min &&
      next.length < previous.length &&
      reason !== 'clear'
    ) {
      this.config.onLimitReached?.({
        kind: 'min',
        limit: min,
        attempted: next,
      });
      return false;
    }
    if (this.sameList(previous, next)) return false;
    let change = this.diff(previous, next, reason);
    const gate = this.config.beforeChange;
    if (gate) {
      let canceled = false;
      let result: boolean | readonly T[] | void;
      try {
        result = gate({
          ...change,
          preventDefault: () => {
            canceled = true;
          },
        });
      } catch {
        this.warn(
          'veto-throw',
          'beforeChange threw; the change was cancelled.',
        );
        return false;
      }
      if (canceled || result === false) return false;
      if (Array.isArray(result)) {
        next = this.normalize(result as readonly T[]);
        if (this.sameList(previous, next)) return false;
        change = this.diff(previous, next, reason);
      }
    }
    const frozen = Object.freeze([...next]);
    if (!this.controlled) this.internal = frozen;
    this.cachedSource = undefined;
    this.config.onChange?.({
      ...change,
      value:
        this.config.emptyValue === 'null' && frozen.length === 0
          ? (null as never)
          : frozen,
    });
    return true;
  }

  private diff(
    previous: readonly T[],
    next: readonly T[],
    reason: MultiChangeReason,
  ): MultiChange<T> {
    return {
      value: Object.freeze([...next]),
      previousValue: previous,
      added: this.minus(next, previous),
      removed: this.minus(previous, next),
      reason,
    };
  }

  /** Items of `list` with no equal item in `other` (hash based unless compareWith is set). */
  private minus(list: readonly T[], other: readonly T[]): T[] {
    if (this.config.compareWith)
      return list.filter((v) => !other.some((o) => this.same(o, v)));
    const keys = new Set(other.map((o) => this.keyOf(o)));
    return list.filter((v) => !keys.has(this.keyOf(v)));
  }

  private sameList(a: readonly T[], b: readonly T[]): boolean {
    return (
      a.length === b.length &&
      a.every((v, i) => b[i] !== undefined && this.same(v, b[i] as T))
    );
  }

  private warn(code: string, message: string): void {
    if (!isDevelopment() || this.warned.has(code)) return;
    this.warned.add(code);
    (this.config.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}
