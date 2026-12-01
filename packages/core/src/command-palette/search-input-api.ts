/** Why the query changed. Imperative calls always report `programmatic`. */
export type QueryChangeReason = 'programmatic';

export interface QueryChangeDetail {
  reason: QueryChangeReason;
  /** The mode the change asks for (for example `'@'`), or `null` for none. */
  mode: string | null;
  /** The query before this change. */
  previousQuery: string;
}

export interface SetQueryOptions {
  /** Activates a prefix mode without typing its prefix. `null` leaves the mode. Omit to keep it. */
  mode?: string | null;
}

export interface OpenOptions {
  mode?: string | null;
  query?: string;
}

/** The minimal input surface the API drives. `HTMLInputElement` satisfies it. */
export interface SearchInputElement {
  value: string;
  focus(options?: { preventScroll?: boolean }): void;
  blur(): void;
  select(): void;
}

export interface SearchInputApiOptions {
  /** Returns the rendered input, or `null` while the palette is closed. */
  getInput: () => SearchInputElement | null;
  /** Controlled query. When set, `setQuery` only emits `onQueryChange`. */
  value?: string;
  /** Initial query for the uncontrolled mode. */
  defaultValue?: string;
  /** Controlled mode. When set (`null` means no mode), mode changes are only emitted. */
  mode?: string | null;
  onQueryChange?: (query: string, detail: QueryChangeDetail) => void;
  /**
   * Called when an uncontrolled change should trigger a search. The host applies its debounce
   * and minimum-length rules here.
   */
  onSearch?: (query: string, mode: string | null) => void;
  /** Called by `open()` so the host can show the palette before the input is focused. */
  onOpen?: () => void;
  /** Warn when a method is called after `dispose()`. Defaults to `false`. */
  development?: boolean;
  /** Receives development warnings. Defaults to `console.warn`. */
  onWarn?: (message: string) => void;
}

interface PendingQuery {
  value: string;
  options: SetQueryOptions;
}

/**
 * Imperative API for the palette query input: `focus`, `blur`, `select`, `clear`, `setQuery`,
 * `getQuery` and `open`. Framework-free; a host component owns one instance and calls
 * {@link SearchInputApi.dispose} when it unmounts.
 *
 * In controlled mode nothing is mutated: the change is emitted through `onQueryChange` and the
 * host pushes the accepted value back with {@link SearchInputApi.update}.
 */
export class SearchInputApi {
  private readonly valueControlled: boolean;
  private readonly modeControlled: boolean;
  private controlledValue: string;
  private controlledMode: string | null;
  private ownValue: string;
  private ownMode: string | null;
  private composing = false;
  private deferred: PendingQuery | undefined;
  private pendingFocus = false;
  private disposed = false;

  constructor(private readonly options: SearchInputApiOptions) {
    this.valueControlled = options.value !== undefined;
    this.modeControlled = options.mode !== undefined;
    this.controlledValue = options.value ?? '';
    this.controlledMode = options.mode ?? null;
    this.ownValue = options.value ?? options.defaultValue ?? '';
    this.ownMode = options.mode ?? null;
  }

  /** The active prefix mode, or `null`. */
  get mode(): string | null {
    return this.modeControlled ? this.controlledMode : this.ownMode;
  }

  /** Pushes new controlled props from the host. Never emits. */
  update(next: { value?: string; mode?: string | null }): void {
    if (this.valueControlled && next.value !== undefined)
      this.controlledValue = next.value;
    if (this.modeControlled && next.mode !== undefined)
      this.controlledMode = next.mode;
  }

  /** Call when the host starts an IME composition in the input. */
  compositionStart(): void {
    this.composing = true;
  }

  /** Call when the composition ends. A `setQuery` made meanwhile is applied now. */
  compositionEnd(): void {
    this.composing = false;
    const pending = this.deferred;
    this.deferred = undefined;
    if (pending && !this.disposed) this.applyQuery(pending.value, pending.options);
  }

  /** Call after the input renders, so a focus requested while closed can run. */
  notifyInputMounted(): void {
    if (!this.pendingFocus || this.disposed) return;
    this.pendingFocus = false;
    this.options.getInput()?.focus({ preventScroll: true });
  }

  focus(): void {
    if (!this.alive('focus')) return;
    this.options.getInput()?.focus({ preventScroll: true });
  }

  blur(): void {
    if (!this.alive('blur')) return;
    this.options.getInput()?.blur();
  }

  select(): void {
    if (!this.alive('select')) return;
    this.options.getInput()?.select();
  }

  clear(): void {
    if (!this.alive('clear')) return;
    this.requestQuery('', {});
  }

  setQuery(value: string, options: SetQueryOptions = {}): void {
    if (!this.alive('setQuery')) return;
    this.requestQuery(value, options);
  }

  getQuery(): string {
    if (!this.alive('getQuery')) return '';
    return this.query;
  }

  /**
   * Opens the palette, optionally already in a mode and with a query, and focuses the input.
   * The prefix does not have to be typed.
   */
  open(options: OpenOptions = {}): void {
    if (!this.alive('open')) return;
    this.options.onOpen?.();
    if (options.mode !== undefined || options.query !== undefined) {
      const change: SetQueryOptions =
        options.mode === undefined ? {} : { mode: options.mode };
      this.requestQuery(options.query ?? '', change);
    }
    const input = this.options.getInput();
    if (input) input.focus({ preventScroll: true });
    else this.pendingFocus = true;
  }

  /** Marks the instance unmounted. Later calls are no-ops. */
  dispose(): void {
    this.disposed = true;
    this.deferred = undefined;
    this.pendingFocus = false;
  }

  private get query(): string {
    if (this.valueControlled) return this.controlledValue;
    const input = this.options.getInput();
    if (input) this.ownValue = input.value;
    return this.ownValue;
  }

  private requestQuery(value: string, options: SetQueryOptions): void {
    if (this.composing) {
      this.deferred = { value, options };
      return;
    }
    this.applyQuery(value, options);
  }

  private applyQuery(value: string, options: SetQueryOptions): void {
    const mode = options.mode === undefined ? this.mode : options.mode;
    const previousQuery = this.query;
    const previousMode = this.mode;
    if (value === previousQuery && mode === previousMode) return;
    if (!this.valueControlled) {
      this.ownValue = value;
      const input = this.options.getInput();
      if (input && input.value !== value) input.value = value;
    }
    if (!this.modeControlled) this.ownMode = mode;
    this.options.onQueryChange?.(value, {
      reason: 'programmatic',
      mode,
      previousQuery,
    });
    if (this.query !== previousQuery || this.mode !== previousMode)
      this.options.onSearch?.(this.query, this.mode);
  }

  private alive(method: string): boolean {
    if (!this.disposed) return true;
    if (this.options.development) {
      const warn = this.options.onWarn ?? ((m: string) => console.warn(m));
      warn(`WarUI: ${method}() called on an unmounted search input; ignored.`);
    }
    return false;
  }
}