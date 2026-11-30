import { isDevelopment } from './dev.js';

/** A property name of the option, or a function that derives the key. */
export type ValueKey<O, K> = (keyof O & string) | ((option: O) => K);

export interface KeyedBindingOptions<O, K> {
  options: readonly O[];
  valueKey: ValueKey<O, K>;
  getOptionLabel: (option: O) => string;
  /** Receives development warnings. Defaults to `console.warn`. */
  onWarn?: (message: string) => void;
}

/**
 * Maps between rich option objects and the primitive key that is committed as the value.
 * Plug `labelOfKey`, `findKeyByLabel` and `compareWith` into a {@link ValueModel}.
 * Keys are compared with `Object.is`, so `1` and `'1'` are different keys.
 */
export class KeyedBinding<O, K = unknown> {
  private byKey = new Map<K, O>();
  private keyByLabel = new Map<string, K>();
  private options: readonly O[];
  private readonly warned = new Set<string>();

  constructor(private readonly config: KeyedBindingOptions<O, K>) {
    this.options = config.options;
    this.index();
  }

  /** Replaces the option list, for example after a refetch. */
  update(options: readonly O[]): void {
    this.options = options;
    this.index();
  }

  keyOf(option: O): K {
    const { valueKey } = this.config;
    return typeof valueKey === 'function'
      ? valueKey(option)
      : (option[valueKey] as unknown as K);
  }

  findByKey(key: K): O | undefined {
    return this.byKey.get(key);
  }

  /** Display label of a key, or `String(key)` when no loaded option has it. */
  labelOfKey = (key: K): string => {
    const option = this.byKey.get(key);
    return option === undefined
      ? String(key)
      : this.config.getOptionLabel(option);
  };

  /** Resolves exactly typed text to the key of the option with that label. */
  findKeyByLabel = (text: string): K | undefined => this.keyByLabel.get(text);

  /** Key equality: the default comparator when `valueKey` is set. */
  compareWith = (a: K, b: K): boolean => Object.is(a, b);

  private index(): void {
    this.byKey = new Map();
    this.keyByLabel = new Map();
    for (const option of this.options) {
      const key = this.keyOf(option);
      if (this.byKey.has(key)) {
        this.warn(
          `Duplicate option key ${String(key)}; the first option wins.`,
        );
        continue;
      }
      this.byKey.set(key, option);
      const label = this.config.getOptionLabel(option);
      if (!this.keyByLabel.has(label)) this.keyByLabel.set(label, key);
    }
  }

  private warn(message: string): void {
    if (!isDevelopment() || this.warned.has(message)) return;
    this.warned.add(message);
    (this.config.onWarn ?? ((m: string) => console.warn(`[warui] ${m}`)))(
      message,
    );
  }
}
