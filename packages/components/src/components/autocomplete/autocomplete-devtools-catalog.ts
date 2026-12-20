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
export function getAutoCompleteWarningCatalog(): readonly AutoCompleteWarning[] {
  return Object.entries(CATALOG).map(([code, v]) => ({ code, ...v }));
}

const createWarning = (code: keyof typeof CATALOG): AutoCompleteWarning => ({
  code,
  ...CATALOG[code]!,
});

/** Checks a configuration for risky or conflicting combinations. */
export function getAutoCompleteDiagnose(
  c: AutoCompleteDevConfig,
): AutoCompleteWarning[] {
  const out: AutoCompleteWarning[] = [];
  const named = Boolean(c.ariaLabel ?? c.label ?? c.labelledBy);
  if (!named)
    out.push(
      createWarning(c.placeholder ? 'PLACEHOLDER_AS_LABEL' : 'NO_ACCESSIBLE_NAME'),
    );
  const hasSource = c.dataSource !== undefined && c.dataSource !== null;
  const hasOptions = (c.options?.length ?? 0) > 0;
  if (!hasSource && !hasOptions) out.push(createWarning('NO_DATA_SOURCE'));
  if (hasSource && hasOptions) out.push(createWarning('OPTIONS_AND_SOURCE'));
  if (c.freeSolo && c.autoSelect) out.push(createWarning('FREESOLO_AUTOSELECT'));
  if (c.disabled && c.readonly) out.push(createWarning('DISABLED_READONLY'));
  if (
    [c.minChars, c.debounce, c.maxResults].some(
      (n) => typeof n === 'number' && n < 0,
    )
  )
    out.push(createWarning('NEGATIVE_NUMBER'));
  if (hasSource && c.debounce === 0) out.push(createWarning('ASYNC_NO_DEBOUNCE'));
  if (hasSource && c.minChars === 0) out.push(createWarning('ASYNC_MIN_CHARS_ZERO'));
  if ((c.options?.length ?? 0) > 1000 && !c.virtualized)
    out.push(createWarning('LARGE_NOT_VIRTUALIZED'));
  return out;
}

/** Dev builds report warnings; production builds stay silent. */
export function getAutoCompleteReportWarnings(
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
export function getAutoCompleteDatasetAdvisories(c: {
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
