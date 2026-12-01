import { isDevelopment } from './dev.js';

/** One prefix mode, for example `>` for commands or `@` for symbols. */
export interface PrefixMode<T = unknown> {
  /** Stable identifier. Unique in a registry. */
  id: string;
  /** Token that selects the mode when typed first. Unique in a registry; longest match wins. */
  prefix: string;
  /** Human readable name, used by the help listing and the mode badge. Default: the id. */
  label?: string;
  /** Short description shown in the help listing. */
  description?: string;
  /** Input placeholder while this mode is active. */
  placeholder?: string;
  /** Text shown when this mode has no results. */
  emptyText?: string;
  /** Items for the term typed after the prefix. */
  source?: (term: string) => readonly T[] | Promise<readonly T[]>;
  /** Structured input: parses the term instead of searching. Such modes skip the min-length rule. */
  parse?: (term: string) => unknown;
  /** Returns an error message for a parsed term, or `undefined` when it is valid. */
  validate?: (parsed: unknown, term: string) => string | undefined;
}

export interface PrefixModeRegistryConfig<T> {
  modes?: readonly PrefixMode<T>[];
  /** Typing exactly this text lists the prefixes. `false` turns the help off. Default `'?'`. */
  helpPrefix?: string | false;
  /** Placeholder of the default mode (no prefix). */
  placeholder?: string;
  /** Empty text of the default mode. */
  emptyText?: string;
}

export interface PrefixResolution<T> {
  /** The matched mode, or `undefined` for the default mode. */
  mode: PrefixMode<T> | undefined;
  /** The matched prefix, or an empty string. */
  prefix: string;
  /** The text after the prefix, without leading whitespace. */
  term: string;
  /** The text is exactly the help prefix. */
  help: boolean;
}

export interface PrefixHelpEntry {
  id: string;
  prefix: string;
  label: string;
  description: string;
}

/**
 * Registry of prefix modes. One input becomes a multi-scope launcher: the leading prefix picks
 * the mode, and each mode brings its own source, placeholder and empty text.
 */
export class PrefixModeRegistry<T = unknown> {
  private readonly list: PrefixMode<T>[] = [];
  private readonly listeners = new Set<() => void>();
  private help: string | false;
  readonly defaults: { placeholder: string; emptyText: string };

  constructor(config: PrefixModeRegistryConfig<T> = {}) {
    this.help = config.helpPrefix ?? '?';
    this.defaults = {
      placeholder: config.placeholder ?? '',
      emptyText: config.emptyText ?? '',
    };
    for (const mode of config.modes ?? []) this.register(mode);
  }

  /** Registered modes, in registration order. */
  get modes(): readonly PrefixMode<T>[] {
    return this.list;
  }

  get helpPrefix(): string | false {
    return this.help;
  }

  set helpPrefix(value: string | false) {
    const clash =
      value === false
        ? undefined
        : this.list.find((mode) => mode.prefix === value);
    if (clash) {
      this.fail(
        `prefix "${String(value)}" is already registered by mode "${clash.id}" and cannot be the help prefix.`,
      );
      return;
    }
    this.help = value;
    this.notify();
  }

  get(id: string | undefined): PrefixMode<T> | undefined {
    return id === undefined ? undefined : this.list.find((m) => m.id === id);
  }

  /**
   * Adds a mode. A duplicate id or prefix throws a descriptive error in development; in
   * production the mode is ignored. Returns whether the mode was added.
   */
  register(mode: PrefixMode<T>): boolean {
    const problem = this.check(mode);
    if (problem) {
      this.fail(problem);
      return false;
    }
    this.list.push(mode);
    this.notify();
    return true;
  }

  /** Removes a mode. Listeners are told so an active mode can fall back to the default. */
  unregister(id: string): boolean {
    const at = this.list.findIndex((m) => m.id === id);
    if (at < 0) return false;
    this.list.splice(at, 1);
    this.notify();
    return true;
  }

  /** Calls the listener after every registry change. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Reads the leading prefix of a query. Longer prefixes are matched first. */
  resolve(text: string): PrefixResolution<T> {
    const byLength = [...this.list].sort(
      (a, b) => b.prefix.length - a.prefix.length,
    );
    for (const mode of byLength) {
      if (!text.startsWith(mode.prefix)) continue;
      return {
        mode,
        prefix: mode.prefix,
        term: text.slice(mode.prefix.length).replace(/^\s+/, ''),
        help: false,
      };
    }
    return {
      mode: undefined,
      prefix: '',
      term: text,
      help: this.help !== false && text === this.help,
    };
  }

  /** Parses and validates a term for a structured mode. Plain modes return the term as is. */
  evaluate(
    mode: PrefixMode<T>,
    term: string,
  ): { parsed: unknown; error: string | undefined } {
    if (!mode.parse) return { parsed: term, error: undefined };
    const parsed = mode.parse(term);
    return { parsed, error: mode.validate?.(parsed, term) };
  }

  /** Structured modes are not blocked by a minimum query length. */
  skipsMinLength(mode: PrefixMode<T> | undefined): boolean {
    return mode?.parse !== undefined;
  }

  /** Placeholder of the mode, or of the default mode when `mode` is `undefined`. */
  placeholderFor(mode: PrefixMode<T> | undefined): string {
    return mode?.placeholder ?? this.defaults.placeholder;
  }

  /** Empty text of the mode, or of the default mode when `mode` is `undefined`. */
  emptyTextFor(mode: PrefixMode<T> | undefined): string {
    return mode?.emptyText ?? this.defaults.emptyText;
  }

  /** Entries of the help listing, in registration order. */
  helpEntries(): PrefixHelpEntry[] {
    return this.list.map((mode) => ({
      id: mode.id,
      prefix: mode.prefix,
      label: mode.label ?? mode.id,
      description: mode.description ?? '',
    }));
  }

  private check(mode: PrefixMode<T>): string | undefined {
    if (mode.id === '') return 'a mode needs a non-empty id.';
    if (mode.prefix === '')
      return `mode "${mode.id}" needs a non-empty prefix.`;
    if (this.list.some((m) => m.id === mode.id))
      return `mode id "${mode.id}" is already registered.`;
    const same = this.list.find((m) => m.prefix === mode.prefix);
    if (same)
      return `prefix "${mode.prefix}" is already registered by mode "${same.id}"; cannot register mode "${mode.id}". Use a different prefix or unregister the first mode.`;
    if (this.help !== false && mode.prefix === this.help)
      return `prefix "${mode.prefix}" is reserved as the help prefix; cannot register mode "${mode.id}".`;
    return undefined;
  }

  private fail(message: string): void {
    if (isDevelopment()) throw new Error(`PrefixModeRegistry: ${message}`);
  }

  private notify(): void {
    for (const listener of [...this.listeners]) listener();
  }
}