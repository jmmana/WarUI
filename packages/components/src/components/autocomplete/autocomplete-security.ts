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

export interface AutoCompleteScopedCache<V> {
  get(query: string): V | undefined;
  set(query: string, value: V): void;
  /** Hashed keys only, never raw queries. */
  readonly keys: readonly string[];
  readonly scopeKey: string;
  setScope(scopeKey: string): void;
  purge(): void;
}

export * from './autocomplete-security-paste.js';
export * from './autocomplete-security-policy.js';

export { createAutocompleteLogger as autoCompleteCreateLogger, createScopedCache as autoCompleteScopedCache } from './autocomplete-scoped-cache.js';

// Names published in 2.0.0.
export { computeAutoCompleteTruncateGraphemes as autoCompleteTruncateGraphemes, getAutoCompleteSanitizePaste as autoCompleteSanitizePaste, getAutoCompleteDetectPii as autoCompleteDetectPii, getAutoCompleteSpoofCheck as autoCompleteSpoofCheck, getAutoCompleteValidateRanges as autoCompleteValidateRanges } from './autocomplete-security-paste.js';
export { isAutoCompleteUrlAllowed as autoCompleteUrlAllowed, getAutoCompleteBudgetedFilter as autoCompleteBudgetedFilter, getAutoCompleteTrustedPolicy as autoCompleteTrustedPolicy, createAutoCompleteStyle as autoCompleteCreateStyle, getAutoCompleteStyleHashes as autoCompleteStyleHashes } from './autocomplete-trusted-content.js';
export { getAutoCompleteSecurityReport as autoCompleteSecurityReport, renderAutoCompleteHtml as autoCompleteRenderHtml } from './autocomplete-security-policy.js';
