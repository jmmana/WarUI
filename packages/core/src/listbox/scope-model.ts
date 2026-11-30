export interface Scope<T> {
  id: string;
  label: string;
  /** Items kept when this scope is active. Omit for "all". */
  filter?: (item: T) => boolean;
  /** Token that selects the scope when typed first, for example `user:` or `@`. */
  prefix?: string;
}

export interface ScopeConfig<T> {
  scopes: readonly Scope<T>[];
  /** Initial scope id. Default: the first scope. */
  initial?: string;
  /** Compare prefixes case-insensitively. Default `true`. */
  prefixIgnoreCase?: boolean;
  onScopeChange?: (detail: {
    scope: string;
    previous: string;
    source: 'api' | 'prefix';
  }) => void;
}

export interface ScopeCount {
  id: string;
  label: string;
  count: number;
}

/**
 * Category scoping for a search: an active scope narrows the items, a typed prefix token can
 * pick the scope, and counts per scope help the user (and a "try another scope" hint).
 */
export class ScopeModel<T> {
  private config: ScopeConfig<T>;
  private current: string;

  constructor(config: ScopeConfig<T>) {
    this.config = config;
    this.current = config.initial ?? config.scopes[0]?.id ?? '';
  }

  get active(): string {
    return this.current;
  }

  get scopes(): readonly Scope<T>[] {
    return this.config.scopes;
  }

  /** Selects a scope. Unknown ids are ignored. Returns whether the scope changed. */
  select(id: string, source: 'api' | 'prefix' = 'api'): boolean {
    if (id === this.current || !this.config.scopes.some((s) => s.id === id))
      return false;
    const previous = this.current;
    this.current = id;
    this.config.onScopeChange?.({ scope: id, previous, source });
    return true;
  }

  /** Moves to the next/previous scope (chips are a roving group), wrapping around. */
  step(direction: 1 | -1): string {
    const list = this.config.scopes;
    if (list.length === 0) return this.current;
    const at = list.findIndex((s) => s.id === this.current);
    const next = list[(at + direction + list.length) % list.length];
    if (next) this.select(next.id);
    return this.current;
  }

  /**
   * Reads a leading prefix token. When found, the scope is selected and the remaining query is
   * returned; otherwise the query is returned untouched.
   */
  parse(text: string): {
    scope: string;
    query: string;
    matchedPrefix?: string;
  } {
    const fold = (v: string): string =>
      this.config.prefixIgnoreCase === false ? v : v.toLowerCase();
    const trimmed = text.replace(/^\s+/, '');
    for (const scope of this.config.scopes) {
      const prefix = scope.prefix;
      if (!prefix || !fold(trimmed).startsWith(fold(prefix))) continue;
      this.select(scope.id, 'prefix');
      return {
        scope: scope.id,
        query: trimmed.slice(prefix.length).replace(/^\s+/, ''),
        matchedPrefix: prefix,
      };
    }
    return { scope: this.current, query: text };
  }

  /** Items visible in the active scope. */
  apply(items: readonly T[]): T[] {
    const filter = this.config.scopes.find(
      (s) => s.id === this.current,
    )?.filter;
    return filter ? items.filter(filter) : [...items];
  }

  /** Match counts per scope for already filtered-by-query items. */
  counts(items: readonly T[]): ScopeCount[] {
    return this.config.scopes.map((s) => ({
      id: s.id,
      label: s.label,
      count: s.filter ? items.filter(s.filter).length : items.length,
    }));
  }

  /** When the active scope has no results, the other scope with the most results (if any). */
  suggest(items: readonly T[]): ScopeCount | undefined {
    const counts = this.counts(items);
    if ((counts.find((c) => c.id === this.current)?.count ?? 0) > 0)
      return undefined;
    return counts
      .filter((c) => c.id !== this.current && c.count > 0)
      .sort((a, b) => b.count - a.count)[0];
  }
}
