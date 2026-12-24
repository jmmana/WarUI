import { getAutoCompleteDiagnose, type AutoCompleteDevConfig, type AutoCompleteWarning } from './autocomplete-devtools-catalog.js';

export interface AutoCompleteDebugSnapshot {
  version: 1;
  at: string;
  config: Record<string, unknown>;
  state: Record<string, unknown>;
  warnings: AutoCompleteWarning[];
}

/** A bug-report snapshot: configuration, state and warnings; the query is redacted by default. */
export function createAutoCompleteDebugSnapshot(
  config: AutoCompleteDevConfig,
  state: {
    query?: string;
    open?: boolean;
    resultCount?: number;
    activeIndex?: number;
  },
  options: { includeQuery?: boolean; now?: () => Date } = {},
): AutoCompleteDebugSnapshot {
  const safeConfig: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(config))
    safeConfig[k] =
      typeof v === 'function'
        ? '[function]'
        : Array.isArray(v)
          ? `[${v.length} items]`
          : v;
  const { query, ...rest } = state;
  return {
    version: 1,
    at: (options.now?.() ?? new Date()).toISOString(),
    config: safeConfig,
    state: {
      ...rest,
      ...(query !== undefined
        ? { query: options.includeQuery ? query : `[${query.length} chars]` }
        : {}),
    },
    warnings: getAutoCompleteDiagnose(config),
  };
}

/** Why each option matched: position, kind and a score (lower is better). */
export function autoCompleteExplainMatches(
  labels: readonly string[],
  query: string,
): {
  label: string;
  kind: 'exact' | 'prefix' | 'word' | 'contains';
  index: number;
  score: number;
}[] {
  const q = query.trim().toLowerCase();
  const out: {
    label: string;
    kind: 'exact' | 'prefix' | 'word' | 'contains';
    index: number;
    score: number;
  }[] = [];
  for (const label of labels) {
    const l = label.toLowerCase();
    const index = l.indexOf(q);
    if (q === '' || index < 0) continue;
    const kind =
      l === q
        ? 'exact'
        : index === 0
          ? 'prefix'
          : /\s/.test(l[index - 1] ?? '')
            ? 'word'
            : 'contains';
    out.push({
      label,
      kind,
      index,
      score: { exact: 0, prefix: 1, word: 2, contains: 3 }[kind] * 1000 + index,
    });
  }
  return out.sort(
    (a, b) => a.score - b.score || a.label.localeCompare(b.label),
  );
}

/** Pseudo-localizes strings (accents, expansion, brackets) to expose untranslated text. */
export function autoCompletePseudoLocale(text: string): string {
  const map: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
    A: 'Á',
    E: 'É',
    I: 'Í',
    O: 'Ó',
    U: 'Ú',
  };
  const body = [...text].map((ch) => map[ch] ?? ch).join('');
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

/** Message keys that are missing from a locale compared with the base set. */
export function autoCompleteLocaleCoverage(
  base: Record<string, string>,
  locale: Record<string, string>,
): { missing: string[]; coverage: number } {
  const keys = Object.keys(base);
  const missing = keys.filter((k) => !(k in locale));
  return {
    missing,
    coverage:
      keys.length === 0 ? 1 : (keys.length - missing.length) / keys.length,
  };
}

export * from './autocomplete-devtools-catalog.js';
export * from './autocomplete-devtools-config.js';

// Names published in 2.0.0.
export { getAutoCompleteWarningCatalog as autoCompleteWarningCatalog, getAutoCompleteDiagnose as autoCompleteDiagnose, getAutoCompleteReportWarnings as autoCompleteReportWarnings, getAutoCompleteDatasetAdvisories as autoCompleteDatasetAdvisories } from './autocomplete-devtools-catalog.js';
export { getAutoCompleteUpgradeConfig as autoCompleteUpgradeConfig, getAutoCompleteTranslateConfig as autoCompleteTranslateConfig, getAutoCompleteFromDatalist as autoCompleteFromDatalist, getAutoCompleteEncodeConfig as autoCompleteEncodeConfig, getAutoCompleteDecodeConfig as autoCompleteDecodeConfig } from './autocomplete-devtools-config.js';
export { createAutoCompleteDebugSnapshot as autoCompleteDebugSnapshot };
