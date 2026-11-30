import { isDevelopment } from './dev.js';

/** Splits a dot path. `\.` is a literal dot and `\\` a literal backslash. */
export function parsePath(path: string): string[] {
  const segments: string[] = [];
  let current = '';
  for (let i = 0; i < path.length; i++) {
    const char = path[i];
    if (char === '\\' && i + 1 < path.length) {
      current += path[++i];
    } else if (char === '.') {
      segments.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  segments.push(current);
  return segments;
}

/** Reads a nested property. A missing intermediate property yields `undefined`, never a throw. */
export function getPath(source: unknown, path: string): unknown {
  let current: unknown = source;
  for (const segment of parsePath(path)) {
    if (current === null || current === undefined) return undefined;
    if (typeof current !== 'object' && typeof current !== 'function')
      return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

export type ItemAccessor<T, R> = (item: T, index: number) => R;

/** What the search layer may match against. */
export type FilterField = 'label' | 'description' | 'value';

export interface OptionModelConfig<T> {
  textField?: string;
  valueField?: string;
  disabledField?: string;
  descriptionField?: string;
  /** Accessors take precedence over their `*Field` counterpart; both set logs a warning. */
  textAccessor?: ItemAccessor<T, unknown>;
  valueAccessor?: ItemAccessor<T, unknown>;
  disabledAccessor?: ItemAccessor<T, unknown>;
  descriptionAccessor?: ItemAccessor<T, unknown>;
  /** Label for items that have no text field, for example primitives. */
  itemToString?: (item: T) => string;
  /** Drops later duplicates of the same item (SameValueZero). */
  dedupe?: boolean;
  /** Fields included in search. Defaults to `['label']`: descriptions are not searched. */
  filterFields?: readonly FilterField[];
  /** `true` (default): the committed value is `option.value`. `false`: it is the item. */
  valuePrimitive?: boolean;
  /** Identity of items when the committed value is an item: a path or a function. */
  trackBy?: string | ((item: T) => unknown);
  /** Overrides `trackBy`. */
  compareWith?: (a: unknown, b: unknown) => boolean;
  idPrefix?: string;
  onWarn?: (message: string) => void;
}

/** A normalized option. `item` is the original reference, never a copy. */
export interface OptionItem<T> {
  /** Stable, unique id, also when items are duplicated: use for `aria-activedescendant`. */
  id: string;
  /** Index in the source data. */
  index: number;
  item: T;
  label: string;
  value: unknown;
  description: string;
  disabled: boolean;
}

interface Parts {
  label: string;
  value: unknown;
  description: string;
  disabled: boolean;
}

function isObject(value: unknown): value is object {
  return (
    (typeof value === 'object' && value !== null) || typeof value === 'function'
  );
}

/** Turns arbitrary data into normalized, accessible options. Framework-free and headless. */
export class OptionModel<T> {
  private config: OptionModelConfig<T>;
  private data: readonly T[];
  private list: readonly OptionItem<T>[] = [];
  private memo = new WeakMap<object, Parts>();
  private readonly warned = new Set<string>();

  constructor(data: readonly T[] = [], config: OptionModelConfig<T> = {}) {
    this.data = data;
    this.config = config;
    this.checkConfig();
    this.rebuild();
  }

  get options(): readonly OptionItem<T>[] {
    return this.list;
  }

  /**
   * Replaces the data and/or the configuration. Accessor results are memoized per item reference
   * and reused for unchanged items as long as the accessor configuration is unchanged.
   */
  update(data?: readonly T[], config?: Partial<OptionModelConfig<T>>): void {
    if (config) {
      const accessorKeys = [
        'textField',
        'valueField',
        'disabledField',
        'descriptionField',
        'textAccessor',
        'valueAccessor',
        'disabledAccessor',
        'descriptionAccessor',
        'itemToString',
      ] as const;
      if (
        accessorKeys.some(
          (key) => key in config && config[key] !== this.config[key],
        )
      ) {
        this.memo = new WeakMap();
      }
      this.config = { ...this.config, ...config };
      this.checkConfig();
    }
    if (data) this.data = data;
    this.rebuild();
  }

  /** The option for a committed value (`option.value` or the item, per `valuePrimitive`). */
  find(committed: unknown): OptionItem<T> | undefined {
    return this.list.find((option) =>
      this.same(this.committedOf(option), committed),
    );
  }

  /** The original item for a committed value (`selectedItem`). */
  selectedItem(committed: unknown): T | undefined {
    return this.find(committed)?.item;
  }

  /** What `valueChange` carries for this option. */
  committedOf(option: OptionItem<T>): unknown {
    return this.config.valuePrimitive === false ? option.item : option.value;
  }

  /** True when two options are the same item, by `compareWith`/`trackBy` identity. */
  sameOption(a: OptionItem<T>, b: OptionItem<T>): boolean {
    return this.same(this.committedOf(a), this.committedOf(b));
  }

  isSelected(option: OptionItem<T>, committed: unknown): boolean {
    return (
      committed !== null &&
      committed !== undefined &&
      this.same(this.committedOf(option), committed)
    );
  }

  /** True when the committed value points to an item that is currently disabled. */
  isSelectionDisabled(committed: unknown): boolean {
    return this.find(committed)?.disabled === true;
  }

  /** Disabled options cannot be committed. */
  isSelectable(option: OptionItem<T>): boolean {
    return !option.disabled;
  }

  get allDisabled(): boolean {
    return this.list.every((option) => option.disabled);
  }

  /**
   * Next option index in `delta` direction, skipping disabled options when asked. Returns `-1`
   * when there is none; wraps around when `wrap` is set.
   */
  nextIndex(
    from: number,
    delta: 1 | -1,
    options: { skipDisabled?: boolean; wrap?: boolean } = {},
  ): number {
    const { skipDisabled = true, wrap = false } = options;
    const count = this.list.length;
    for (let step = 1; step <= count; step++) {
      let index = from + delta * step;
      if (index < 0 || index >= count) {
        if (!wrap) return -1;
        index = ((index % count) + count) % count;
      }
      const option = this.list[index];
      if (option && (!skipDisabled || !option.disabled)) return index;
    }
    return -1;
  }

  /** The strings the search layer should match for an option, per `filterFields`. */
  searchTexts(option: OptionItem<T>): string[] {
    const fields = this.config.filterFields ?? ['label'];
    return fields.map((field) =>
      field === 'label'
        ? option.label
        : field === 'description'
          ? option.description
          : this.text(option.value),
    );
  }

  private same(a: unknown, b: unknown): boolean {
    const { compareWith, trackBy, valuePrimitive } = this.config;
    try {
      if (compareWith) return compareWith(a, b);
      if (trackBy && valuePrimitive === false) {
        const key = (x: unknown): unknown =>
          typeof trackBy === 'function' ? trackBy(x as T) : getPath(x, trackBy);
        return Object.is(key(a), key(b));
      }
    } catch {
      this.warn(
        'compare-throw',
        'compareWith or trackBy threw an error; items were treated as different.',
      );
      return false;
    }
    return Object.is(a, b);
  }

  private rebuild(): void {
    const seen = new Set<unknown>();
    const values = new Set<unknown>();
    const prefix = this.config.idPrefix ?? 'war-option';
    const next: OptionItem<T>[] = [];
    this.data.forEach((item, index) => {
      if (item === null || item === undefined) {
        this.warn(
          'nullish',
          'null and undefined entries are skipped and never rendered as options.',
        );
        return;
      }
      if (typeof item === 'symbol') {
        this.warn(
          'symbol',
          'Symbol entries are not supported and were skipped.',
        );
        return;
      }
      if (this.config.dedupe) {
        if (seen.has(item)) return;
        seen.add(item);
      }
      const parts = this.partsOf(item, index);
      if (this.config.valueField || this.config.valueAccessor) {
        if (values.has(parts.value))
          this.warn(
            'duplicate-key',
            'Duplicate option values were found; selection may be ambiguous.',
          );
        values.add(parts.value);
      }
      next.push({ id: `${prefix}-${index}`, index, item, ...parts });
    });
    this.list = next;
  }

  private partsOf(item: T, index: number): Parts {
    if (isObject(item)) {
      const cached = this.memo.get(item);
      if (cached) return cached;
    }
    const c = this.config;
    const read = <R>(
      accessor: ItemAccessor<T, R> | undefined,
      field: string | undefined,
      fallback: () => R,
    ): R => {
      try {
        if (accessor) return accessor(item, index);
        if (field !== undefined) return getPath(item, field) as R;
      } catch {
        this.warn(
          'accessor-throw',
          'An accessor threw an error; a fallback value was used.',
        );
        return undefined as R;
      }
      return fallback();
    };
    const textRaw = read<unknown>(c.textAccessor, c.textField, () => {
      if (c.itemToString) return c.itemToString(item);
      return isObject(item) ? undefined : item;
    });
    if (textRaw === undefined && isObject(item) && !c.textAccessor) {
      this.warn(
        'missing-text',
        'An object item has no text: set textField, textAccessor or itemToString. An empty label was used.',
      );
    }
    const parts: Parts = {
      label: this.text(textRaw),
      value: read<unknown>(c.valueAccessor, c.valueField, () => item),
      description: this.text(
        read<unknown>(c.descriptionAccessor, c.descriptionField, () => ''),
      ),
      disabled: Boolean(
        read<unknown>(c.disabledAccessor, c.disabledField, () => false),
      ),
    };
    if (isObject(item)) this.memo.set(item, parts);
    return parts;
  }

  /** Coerces to display text. Numbers, booleans and bigints use `String()`; nullish is empty. */
  private text(value: unknown): string {
    if (typeof value === 'string') return value;
    if (value === null || value === undefined) return '';
    if (
      typeof value === 'number' ||
      typeof value === 'boolean' ||
      typeof value === 'bigint'
    )
      return String(value);
    this.warn(
      'text-type',
      'A label was not a string, number or boolean; it was coerced with String().',
    );
    // eslint-disable-next-line @typescript-eslint/no-base-to-string
    return String(value);
  }

  private checkConfig(): void {
    const c = this.config;
    const pairs: [unknown, unknown, string][] = [
      [c.textAccessor, c.textField, 'text'],
      [c.valueAccessor, c.valueField, 'value'],
      [c.disabledAccessor, c.disabledField, 'disabled'],
      [c.descriptionAccessor, c.descriptionField, 'description'],
    ];
    for (const [accessor, field, name] of pairs) {
      if (accessor && field !== undefined) {
        this.warn(
          `both-${name}`,
          `Both ${name}Accessor and ${name}Field are set; the accessor wins.`,
        );
      }
    }
  }

  private warn(key: string, message: string): void {
    if (!isDevelopment() || this.warned.has(key)) return;
    this.warned.add(key);
    (this.config.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}
