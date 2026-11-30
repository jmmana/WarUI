/** What to show while a missing value's label is being looked up. */
export type UnresolvedDisplay = 'raw' | 'placeholder' | 'loading';

export type ResolveStatus = 'idle' | 'pending' | 'resolved' | 'error';

export interface ValueResolverOptions<T> {
  /** Looks up the display label of a value that is not in the loaded options. */
  resolveValue: (
    value: T,
    signal: AbortSignal,
  ) => Promise<string | null | undefined>;
  unresolvedDisplay?: UnresolvedDisplay;
  /** Text used by `unresolvedDisplay: 'placeholder'`. Defaults to an empty string. */
  placeholderText?: string;
  /** Text used by `unresolvedDisplay: 'loading'`. */
  loadingText?: string;
  /** Caches successful lookups per value so each unresolved key is resolved once. Default `true`. */
  cache?: boolean;
  onResolved?: (value: T, label: string) => void;
  onError?: (error: unknown, value: T) => void;
}

type Listener = () => void;

/**
 * Resolves the display label of a committed value that the loaded options do not contain, for
 * example with paged or async lists. It never changes the value: pending, failed and empty
 * lookups all keep it. A lookup superseded by a newer value is aborted and its result discarded.
 */
export class ValueResolver<T> {
  private current: {
    value: T;
    id: number;
    controller: AbortController;
  } | null = null;
  private counter = 0;
  private state: ResolveStatus = 'idle';
  private resolvedLabel: string | null = null;
  private lastError: unknown = null;
  private readonly cached = new Map<T, string>();
  private readonly listeners = new Set<Listener>();

  constructor(private readonly options: ValueResolverOptions<T>) {}

  get status(): ResolveStatus {
    return this.state;
  }

  /** `aria-busy` while a lookup is in flight. */
  get busy(): boolean {
    return this.state === 'pending';
  }

  get error(): unknown {
    return this.lastError;
  }

  /** The text to show for the current value: the resolved label or the interim display. */
  get label(): string {
    if (this.current === null) return '';
    if (this.state === 'resolved' && this.resolvedLabel !== null)
      return this.resolvedLabel;
    if (this.state === 'pending') {
      const { unresolvedDisplay = 'raw' } = this.options;
      if (unresolvedDisplay === 'placeholder')
        return this.options.placeholderText ?? '';
      if (unresolvedDisplay === 'loading')
        return this.options.loadingText ?? 'Loading…';
    }
    return String(this.current.value);
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Starts resolving `value`. `null` cancels and goes idle. The same pending value is not repeated. */
  resolve(value: T | null): void {
    if (value === null) {
      this.cancel();
      return;
    }
    if (
      this.current &&
      this.state === 'pending' &&
      Object.is(this.current.value, value)
    )
      return;
    const hit =
      this.options.cache === false ? undefined : this.cached.get(value);
    if (hit !== undefined) {
      this.current?.controller.abort();
      this.current = {
        value,
        id: ++this.counter,
        controller: new AbortController(),
      };
      this.state = 'resolved';
      this.resolvedLabel = hit;
      this.lastError = null;
      this.notify();
      return;
    }
    this.current?.controller.abort();
    const request = {
      value,
      id: ++this.counter,
      controller: new AbortController(),
    };
    this.current = request;
    this.state = 'pending';
    this.resolvedLabel = null;
    this.lastError = null;
    this.notify();
    // The async wrapper turns a synchronous throw into a rejection.
    const lookup = (async () =>
      this.options.resolveValue(value, request.controller.signal))();
    lookup.then(
      (label) => {
        if (this.current?.id !== request.id) return;
        if (label === null || label === undefined) {
          this.state = 'resolved';
          this.resolvedLabel = null;
        } else {
          this.state = 'resolved';
          this.resolvedLabel = label;
          if (this.options.cache !== false) this.cached.set(value, label);
          this.options.onResolved?.(value, label);
        }
        this.notify();
      },
      (error: unknown) => {
        if (this.current?.id !== request.id) return;
        this.state = 'error';
        this.lastError = error;
        this.options.onError?.(error, value);
        this.notify();
      },
    );
  }

  cancel(): void {
    this.current?.controller.abort();
    this.current = null;
    this.state = 'idle';
    this.resolvedLabel = null;
    this.lastError = null;
    this.notify();
  }

  private notify(): void {
    for (const listener of this.listeners) listener();
  }
}
