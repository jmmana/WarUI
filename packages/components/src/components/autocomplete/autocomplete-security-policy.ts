

export interface AutoCompleteSecurityConfig {
  renderMode?: 'text' | 'html';
  sanitizer?: unknown;
  historyEnabled?: boolean;
  historyPersistent?: boolean;
  sensitive?: boolean;
  allowCustomValue?: boolean;
  credentials?: string;
  maxQueryLength?: number;
}

/** Risky combinations of the effective configuration. */
export function getAutoCompleteSecurityReport(
  c: AutoCompleteSecurityConfig,
): string[] {
  const out: string[] = [];
  if (c.renderMode === 'html' && !c.sanitizer)
    out.push('html render mode without a sanitizer');
  if (c.sensitive && c.historyEnabled)
    out.push('history enabled in sensitive mode');
  if (c.historyPersistent) out.push('history is persisted to storage');
  if (c.credentials === 'include')
    out.push('remote requests send credentials cross-site');
  if (c.maxQueryLength === undefined) out.push('no maximum query length');
  return out;
}

/** A sanitized HTML result: a string or a Trusted Types object that stringifies. */
export type AutoCompleteSanitizerOutput = string | { toString(): string };

export interface AutoCompleteHtmlRenderResult {
  /** `html` only when a sanitizer produced a string or TrustedHTML; otherwise `text`. */
  mode: 'text' | 'html';
  value: string;
  /** Set when html was requested but fell back to text. */
  warning?: 'HTML_WITHOUT_SANITIZER' | 'SANITIZER_BAD_OUTPUT';
}

/**
 * Opt-in trusted-HTML rendering. Without a sanitizer, or with a sanitizer that returns
 * something other than a string or TrustedHTML, the raw value is shown as text.
 * The sanitizer runs once per unique HTML string per cache.
 */
export function renderAutoCompleteHtml(
  raw: string,
  options: {
    renderMode?: 'text' | 'html';
    htmlSanitizer?: ((html: string) => unknown) | undefined;
    cache?: Map<string, AutoCompleteHtmlRenderResult>;
  } = {},
): AutoCompleteHtmlRenderResult {
  if (options.renderMode !== 'html') return { mode: 'text', value: raw };
  const hit = options.cache?.get(raw);
  if (hit) return hit;
  let result: AutoCompleteHtmlRenderResult;
  if (!options.htmlSanitizer) {
    result = { mode: 'text', value: raw, warning: 'HTML_WITHOUT_SANITIZER' };
  } else {
    const out = options.htmlSanitizer(raw);
    const ok =
      typeof out === 'string' ||
      (typeof out === 'object' &&
        out !== null &&
        typeof (out as { toString?: unknown }).toString === 'function' &&
        Object.prototype.toString.call(out) === '[object TrustedHTML]');
    result = ok
      ? { mode: 'html', value: `${out as string}` }
      : { mode: 'text', value: raw, warning: 'SANITIZER_BAD_OUTPUT' };
  }
  options.cache?.set(raw, result);
  return result;
}

export interface AutoCompleteTrustedPolicy {
  /** Name of the lazily created Trusted Types policy. */
  readonly name: string;
  /** True once a policy has been created. */
  readonly created: boolean;
  /** Sanitize through the policy (created on first call); `null` when unavailable. */
  createHtml(html: string): unknown;
}

export { isAutoCompleteUrlAllowed, getAutoCompleteBudgetedFilter, getAutoCompleteTrustedPolicy, createAutoCompleteStyle, getAutoCompleteStyleHashes } from './autocomplete-trusted-content.js';
