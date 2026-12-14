/** Developer diagnostics: configuration warnings, advisories, migration and sharing helpers. */

export interface AutoCompleteDevConfig {
  options?: readonly unknown[] | undefined;
  dataSource?: unknown;
  multiple?: boolean;
  freeSolo?: boolean;
  minChars?: number;
  debounce?: number;
  ariaLabel?: string | undefined;
  label?: string | undefined;
  labelledBy?: string | undefined;
  placeholder?: string | undefined;
  disabled?: boolean;
  readonly?: boolean;
  virtualized?: boolean;
  maxResults?: number;
  autoSelect?: boolean;
  autoHighlight?: boolean;
  [key: string]: unknown;
}

export interface AutoCompleteWarning {
  code: string;
  severity: 'error' | 'warning' | 'info';
  message: string;
}

const CATALOG: Record<string, Omit<AutoCompleteWarning, 'code'>> = {
  NO_ACCESSIBLE_NAME: {
    severity: 'error',
    message:
      'Set label, aria-label or aria-labelledby so the combobox has a name.',
  },
  NO_DATA_SOURCE: {
    severity: 'warning',
    message: 'No options or data source: the list will always be empty.',
  },
  OPTIONS_AND_SOURCE: {
    severity: 'warning',
    message: 'Both options and a data source are set; the data source wins.',
  },
  FREESOLO_AUTOSELECT: {
    severity: 'warning',
    message: 'autoSelect with freeSolo can replace what the user typed.',
  },
  DISABLED_READONLY: {
    severity: 'info',
    message:
      'disabled already implies read-only; readonly has no extra effect.',
  },
  NEGATIVE_NUMBER: {
    severity: 'error',
    message: 'minChars, debounce and maxResults must not be negative.',
  },
  ASYNC_NO_DEBOUNCE: {
    severity: 'warning',
    message:
      'An async data source with debounce 0 sends a request per keystroke.',
  },
  ASYNC_MIN_CHARS_ZERO: {
    severity: 'info',
    message: 'An async data source with minChars 0 requests on focus.',
  },
  LARGE_NOT_VIRTUALIZED: {
    severity: 'warning',
    message: 'More than 1000 options without virtualization can slow the list.',
  },
  PLACEHOLDER_AS_LABEL: {
    severity: 'warning',
    message: 'A placeholder is not an accessible name; add a label.',
  },
};

/** The documented warning codes, with their severity and message. */
export function autoCompleteWarningCatalog(): readonly AutoCompleteWarning[] {
  return Object.entries(CATALOG).map(([code, v]) => ({ code, ...v }));
}

const warn = (code: keyof typeof CATALOG): AutoCompleteWarning => ({
  code,
  ...CATALOG[code]!,
});

/** Checks a configuration for risky or conflicting combinations. */
export function autoCompleteDiagnose(
  c: AutoCompleteDevConfig,
): AutoCompleteWarning[] {
  const out: AutoCompleteWarning[] = [];
  const named = Boolean(c.ariaLabel ?? c.label ?? c.labelledBy);
  if (!named)
    out.push(
      warn(c.placeholder ? 'PLACEHOLDER_AS_LABEL' : 'NO_ACCESSIBLE_NAME'),
    );
  const hasSource = c.dataSource !== undefined && c.dataSource !== null;
  const hasOptions = (c.options?.length ?? 0) > 0;
  if (!hasSource && !hasOptions) out.push(warn('NO_DATA_SOURCE'));
  if (hasSource && hasOptions) out.push(warn('OPTIONS_AND_SOURCE'));
  if (c.freeSolo && c.autoSelect) out.push(warn('FREESOLO_AUTOSELECT'));
  if (c.disabled && c.readonly) out.push(warn('DISABLED_READONLY'));
  if (
    [c.minChars, c.debounce, c.maxResults].some(
      (n) => typeof n === 'number' && n < 0,
    )
  )
    out.push(warn('NEGATIVE_NUMBER'));
  if (hasSource && c.debounce === 0) out.push(warn('ASYNC_NO_DEBOUNCE'));
  if (hasSource && c.minChars === 0) out.push(warn('ASYNC_MIN_CHARS_ZERO'));
  if ((c.options?.length ?? 0) > 1000 && !c.virtualized)
    out.push(warn('LARGE_NOT_VIRTUALIZED'));
  return out;
}

/** Dev builds report warnings; production builds stay silent. */
export function autoCompleteReportWarnings(
  warnings: readonly AutoCompleteWarning[],
  options: {
    production?: boolean;
    log?: (w: AutoCompleteWarning) => void;
  } = {},
): number {
  if (options.production) return 0;
  const log =
    options.log ??
    ((w) => console.warn(`[war-autocomplete] ${w.code}: ${w.message}`));
  warnings.forEach(log);
  return warnings.length;
}

export interface AutoCompleteDatasetAdvisory {
  code: string;
  message: string;
}

/** Advice for large datasets. */
export function autoCompleteDatasetAdvisories(c: {
  size: number;
  virtualized?: boolean;
  debounce?: number;
  maxResults?: number;
  filterIsAsync?: boolean;
}): AutoCompleteDatasetAdvisory[] {
  const out: AutoCompleteDatasetAdvisory[] = [];
  if (c.size > 1000 && !c.virtualized)
    out.push({
      code: 'VIRTUALIZE',
      message: 'Enable virtualization above 1000 options.',
    });
  if (c.size > 10000 && !c.filterIsAsync)
    out.push({
      code: 'SERVER_FILTER',
      message: 'Filter on the server above 10000 options.',
    });
  if (c.size > 500 && c.maxResults === undefined)
    out.push({
      code: 'CAP_RESULTS',
      message: 'Set maxResults to cap rendered rows.',
    });
  if (c.size > 5000 && (c.debounce ?? 0) < 100)
    out.push({
      code: 'RAISE_DEBOUNCE',
      message: 'Use a debounce of at least 100 ms.',
    });
  return out;
}

const DEPRECATED: Record<string, { replacement: string; since: string }> = {
  minLength: { replacement: 'minChars', since: '0.4' },
  delay: { replacement: 'debounce', since: '0.4' },
  source: { replacement: 'dataSource', since: '0.4' },
  allowCustom: { replacement: 'freeSolo', since: '0.5' },
};

/** Renames deprecated options and lists what changed. */
export function autoCompleteUpgradeConfig(old: Record<string, unknown>): {
  config: Record<string, unknown>;
  changes: { from: string; to: string; since: string }[];
} {
  const config: Record<string, unknown> = {};
  const changes: { from: string; to: string; since: string }[] = [];
  for (const [k, v] of Object.entries(old)) {
    const d = DEPRECATED[k];
    if (d) {
      config[d.replacement] = v;
      changes.push({ from: k, to: d.replacement, since: d.since });
    } else config[k] = v;
  }
  return { config, changes };
}

const TRANSLATE: Record<string, Record<string, string>> = {
  jqueryui: {
    minLength: 'minChars',
    delay: 'debounce',
    source: 'dataSource',
    autoFocus: 'autoHighlight',
  },
  select2: {
    minimumInputLength: 'minChars',
    tags: 'freeSolo',
    multiple: 'multiple',
    data: 'options',
  },
  muiAutocomplete: {
    freeSolo: 'freeSolo',
    options: 'options',
    multiple: 'multiple',
    autoHighlight: 'autoHighlight',
    disabled: 'disabled',
  },
};

/** Translates another library's options into WarAutocomplete options; unknown keys are reported. */
export function autoCompleteTranslateConfig(
  library: keyof typeof TRANSLATE,
  config: Record<string, unknown>,
): { config: Record<string, unknown>; unmapped: string[] } {
  const map = TRANSLATE[library] ?? {};
  const out: Record<string, unknown> = {};
  const unmapped: string[] = [];
  for (const [k, v] of Object.entries(config)) {
    if (map[k]) out[map[k]] = v;
    else unmapped.push(k);
  }
  return { config: out, unmapped };
}

/** The `<datalist>` equivalent: native attributes mapped to WarAutocomplete options. */
export function autoCompleteFromDatalist(input: {
  list: readonly string[];
  placeholder?: string;
  required?: boolean;
}): Record<string, unknown> {
  return {
    options: [...input.list],
    freeSolo: true,
    minChars: 0,
    ...(input.placeholder ? { placeholder: input.placeholder } : {}),
    ...(input.required ? { required: true } : {}),
  };
}

/** Configuration to and from a URL fragment (shareable playground links). */
export function autoCompleteEncodeConfig(
  config: Record<string, unknown>,
): string {
  return encodeURIComponent(JSON.stringify(config));
}
export function autoCompleteDecodeConfig(
  hash: string,
): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(decodeURIComponent(hash.replace(/^#/, '')));
    return v && typeof v === 'object' && !Array.isArray(v)
      ? (v as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export interface AutoCompleteDebugSnapshot {
  version: 1;
  at: string;
  config: Record<string, unknown>;
  state: Record<string, unknown>;
  warnings: AutoCompleteWarning[];
}

/** A bug-report snapshot: configuration, state and warnings; the query is redacted by default. */
export function autoCompleteDebugSnapshot(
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
    warnings: autoCompleteDiagnose(config),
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
