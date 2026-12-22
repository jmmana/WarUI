/** A logger and a cache scoped per user, for apps. */
import { autoCompleteRedactQuery } from './autocomplete-security.js';
import type { AutoCompleteRedactMode, AutoCompleteScopedCache } from './autocomplete-security.js';

/** A logger that is silent unless `debug` is true and redacts the query field. */
export function createAutocompleteLogger(options: {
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

/** In-memory suggestion cache scoped by `scopeKey`; a scope change purges the old scope. */
export function createScopedCache<V>(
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
