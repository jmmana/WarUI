export type AutoCompleteRedactMode = 'length-only' | 'hash' | 'none';

/** Redacts a query for events and logs: length only by default, salted hash or plain. */
export function autoCompleteRedactQuery(
  query: string,
  mode: AutoCompleteRedactMode = 'length-only',
  salt = '',
): string {
  if (mode === 'none') return query;
  if (mode === 'length-only') return `[${query.length} chars]`;
  let h = 2166136261;
  for (const ch of salt + '\u0000' + query) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return `#${(h >>> 0).toString(16).padStart(8, '0')}`;
}

/** A logger that is silent unless `debug` is true and redacts the query field. */
export function autoCompleteCreateLogger(options: {
  debug?: boolean;
  redactQuery?: AutoCompleteRedactMode;
  salt?: string;
  logger?: (message: string, data: Record<string, unknown>) => void;
}) {
  const sessionSalt =
    options.salt ??
    Math.random().toString(36).slice(2) + Date.now().toString(36);
  return (message: string, data: Record<string, unknown> = {}) => {
    if (!options.debug) return;
    const safe =
      typeof data.query === 'string'
        ? {
            ...data,
            query: autoCompleteRedactQuery(
              data.query,
              options.redactQuery ?? 'length-only',
              sessionSalt,
            ),
          }
        : data;
    (options.logger ?? ((m, d) => console.debug(m, d)))(message, safe);
  };
}

export interface AutoCompleteScopedCache<V> {
  get(query: string): V | undefined;
  set(query: string, value: V): void;
  /** Hashed keys only, never raw queries. */
  readonly keys: readonly string[];
  readonly scopeKey: string;
  setScope(scopeKey: string): void;
  purge(): void;
}

/** In-memory suggestion cache scoped by `scopeKey`; a scope change purges the old scope. */
export function autoCompleteScopedCache<V>(
  options: {
    scopeKey?: string;
    ttlMs?: number;
    maxEntries?: number;
    now?: () => number;
  } = {},
): AutoCompleteScopedCache<V> {
  const now = options.now ?? Date.now;
  const max = options.maxEntries ?? 100;
  let scope = options.scopeKey ?? '';
  const entries = new Map<string, { value: V; at: number }>();
  const key = (q: string) => `${autoCompleteRedactQuery(q, 'hash', scope)}`;
  return {
    get scopeKey() {
      return scope;
    },
    get keys() {
      return [...entries.keys()];
    },
    get(q) {
      const k = key(q);
      const e = entries.get(k);
      if (!e) return undefined;
      if (options.ttlMs !== undefined && now() - e.at > options.ttlMs) {
        entries.delete(k);
        return undefined;
      }
      entries.delete(k);
      entries.set(k, e);
      return e.value;
    },
    set(q, value) {
      const k = key(q);
      entries.delete(k);
      entries.set(k, { value, at: now() });
      while (entries.size > max) entries.delete(entries.keys().next().value!);
    },
    setScope(next) {
      if (next !== scope) entries.clear();
      scope = next;
    },
    purge() {
      entries.clear();
    },
  };
}

export * from './autocomplete-security-paste.js';
export * from './autocomplete-security-policy.js';
