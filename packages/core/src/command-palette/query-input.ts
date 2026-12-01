export type QueryChangeReason =
  'input' | 'clear' | 'prefix' | 'paste' | 'programmatic';

export interface QueryChangeDetail {
  reason: QueryChangeReason;
  /** The value shown before this change. */
  previous: string;
}

export interface QueryInputOptions {
  /** Controlled value. When defined (not `undefined` or `null`), the host owns the query. */
  query?: string | null;
  /** Seeds the query on first open (and on every open when `resetQueryOnClose` is set). Ignored while controlled. */
  defaultQuery?: string;
  /** Restore `defaultQuery` on the next open. Default `false`. */
  resetQueryOnClose?: boolean;
  /** Longer values are truncated. */
  maxLength?: number;
  /** Characters that activate a mode when they start the query, for example `>`, `@`, `#`, `:`. */
  prefixes?: readonly string[];
  /** Receives the proposed value for every user edit, in both modes. */
  onQueryChange?: (query: string, detail: QueryChangeDetail) => void;
  /** Receives development warnings. Defaults to `console.warn`. */
  warn?: (message: string) => void;
}

export interface QueryMode {
  prefix: string;
  /** The query without the prefix. */
  text: string;
}

type Listener = () => void;

function isControlled(options: QueryInputOptions): boolean {
  return options.query !== undefined && options.query !== null;
}

/**
 * Query state of a command palette input, controlled or uncontrolled.
 *
 * Uncontrolled: the instance owns the value, seeded from `defaultQuery`.
 * Controlled: the value always equals `query`; `change()` only proposes a value through
 * `onQueryChange`, and the host applies it (or not) with `update({ query })`.
 */
export class QueryInput {
  private options: QueryInputOptions;
  private current: string;
  private caretPosition: number;
  private opened = false;
  private hasOpened = false;
  private composing = false;
  private pending: string | undefined;
  private proposal: { value: string; caret: number } | undefined;
  private readonly listeners = new Set<Listener>();

  constructor(options: QueryInputOptions = {}) {
    this.options = options;
    this.current = isControlled(options)
      ? (options.query as string)
      : this.seed();
    this.caretPosition = this.current.length;
  }

  /** The value the input should display. */
  get value(): string {
    return this.current;
  }

  /** Where the caret should be. Preserved across length-preserving transforms. */
  get caret(): number {
    return this.caretPosition;
  }

  get controlled(): boolean {
    return isControlled(this.options);
  }

  get isOpen(): boolean {
    return this.opened;
  }

  /** The active prefix mode, derived from the current value. */
  get mode(): QueryMode | null {
    const prefix = this.options.prefixes?.find(
      (p) => p !== '' && this.current.startsWith(p),
    );
    return prefix === undefined
      ? null
      : { prefix, text: this.current.slice(prefix.length) };
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Opens the palette. Seeds `defaultQuery` on first open, or on every open with `resetQueryOnClose`. Caret goes to the end. */
  open(): void {
    if (this.opened) return;
    this.opened = true;
    if (
      !this.controlled &&
      (!this.hasOpened || this.options.resetQueryOnClose)
    ) {
      this.current = this.seed();
    }
    this.hasOpened = true;
    this.caretPosition = this.current.length;
    this.notify();
  }

  close(): void {
    this.opened = false;
    this.composing = false;
    this.flushPending();
  }

  /** Applies a user edit. In controlled mode the value only changes when the host calls `update`. */
  change(
    proposed: string,
    reason: QueryChangeReason = 'input',
    caret?: number,
  ): void {
    const next = this.truncate(proposed);
    const previous = this.current;
    if (next === previous) return;
    const position = Math.min(caret ?? next.length, next.length);
    if (this.controlled) {
      this.proposal = { value: next, caret: position };
    } else {
      this.current = next;
      this.caretPosition = position;
      this.notify();
    }
    this.options.onQueryChange?.(next, { reason, previous });
  }

  clear(): void {
    this.change('', 'clear');
  }

  setQuery(value: string): void {
    this.change(value, 'programmatic');
  }

  compositionStart(): void {
    this.composing = true;
  }

  /** Ends IME composition and applies any external value that arrived meanwhile. */
  compositionEnd(): void {
    this.composing = false;
    this.flushPending();
  }

  /**
   * Updates options. Changing `defaultQuery` never overwrites the current text. Switching between
   * controlled and uncontrolled warns; a `query` of `null` or `undefined` leaves the last value in
   * place and the instance becomes uncontrolled.
   */
  update(patch: Partial<QueryInputOptions>): void {
    const was = this.controlled;
    this.options = { ...this.options, ...patch };
    const now = this.controlled;
    if (was !== now) {
      this.warn(
        `QueryInput switched from ${was ? 'controlled' : 'uncontrolled'} to ${
          now ? 'controlled' : 'uncontrolled'
        }. Choose one mode for the lifetime of the component.`,
      );
    }
    if (now) {
      const value = this.options.query as string;
      if (this.composing) this.pending = value;
      else this.applyExternal(value);
    } else {
      this.pending = undefined;
      this.proposal = undefined;
    }
  }

  private flushPending(): void {
    if (this.pending === undefined || this.composing) return;
    const value = this.pending;
    this.pending = undefined;
    this.applyExternal(value);
  }

  private applyExternal(value: string): void {
    const proposal = this.proposal;
    this.proposal = undefined;
    const caret = proposal
      ? Math.min(
          Math.max(proposal.caret + value.length - proposal.value.length, 0),
          value.length,
        )
      : value.length;
    if (value === this.current && caret === this.caretPosition) return;
    this.current = value;
    this.caretPosition = caret;
    this.notify();
  }

  private seed(): string {
    return this.truncate(this.options.defaultQuery ?? '');
  }

  private truncate(value: string): string {
    const max = this.options.maxLength;
    return max !== undefined && Number.isFinite(max) && max >= 0
      ? value.slice(0, max)
      : value;
  }

  private warn(message: string): void {
    if (this.options.warn) this.options.warn(message);
    // eslint-disable-next-line no-console
    else console.warn(message);
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}