/** Whether a URL used in a template is allowed (protocol allow-list; relative URLs pass). */
export function isAutoCompleteUrlAllowed(
  url: string,
  protocols: readonly string[] = ['http:', 'https:', 'mailto:'],
): boolean {
  const trimmed = url.replace(/[\u0000- ]/g, '');
  if (
    /^(\/|\.\/|\.\.\/|#|\?)/.test(trimmed) ||
    !/^[a-z][a-z0-9+.-]*:/i.test(trimmed)
  )
    return true;
  const proto = trimmed.slice(0, trimmed.indexOf(':') + 1).toLowerCase();
  return protocols.includes(proto);
}

/** Filters a list within a time budget; returns what was scanned and whether it was cut. */
export function getAutoCompleteBudgetedFilter<T>(
  items: readonly T[],
  predicate: (item: T) => boolean,
  budgetMs: number,
  now: () => number = () => performance.now(),
): { items: T[]; complete: boolean } {
  const start = now();
  const out: T[] = [];
  for (let i = 0; i < items.length; i++) {
    if (i % 256 === 0 && now() - start > budgetMs)
      return { items: out, complete: false };
    if (predicate(items[i]!)) out.push(items[i]!);
  }
  return { items: out, complete: true };
}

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

/**
 * Lazy Trusted Types policy whose createHTML delegates only to `htmlSanitizer`.
 * Nothing is created in text mode because `createHtml` is never called there.
 */
export function getAutoCompleteTrustedPolicy(
  name: string,
  htmlSanitizer: (html: string) => string,
  factory?: {
    createPolicy(
      name: string,
      rules: { createHTML(html: string): string },
    ): { createHTML(html: string): unknown };
  } | null,
): AutoCompleteTrustedPolicy {
  let policy: { createHTML(html: string): unknown } | null | undefined;
  return {
    name,
    get created() {
      return policy != null;
    },
    createHtml(html) {
      if (policy === undefined) {
        const tt =
          factory === undefined
            ? (globalThis as { trustedTypes?: typeof factory }).trustedTypes
            : factory;
        try {
          policy = tt
            ? tt.createPolicy(name, { createHTML: (s) => htmlSanitizer(s) })
            : null;
        } catch {
          policy = null;
        }
      }
      return policy ? policy.createHTML(html) : null;
    },
  };
}

/** Creates `<style>` elements that carry the configured nonce (instance overrides global). */
export function createAutoCompleteStyle(
  css: string,
  options: {
    cspNonce?: string | undefined;
    globalNonce?: string | undefined;
    styleInjection?: 'auto' | 'none-external-css';
    document?: Document;
  } = {},
): HTMLStyleElement | null {
  if (options.styleInjection === 'none-external-css') return null;
  const doc = options.document ?? document;
  const el = doc.createElement('style');
  const nonce = options.cspNonce ?? options.globalNonce;
  if (nonce) el.setAttribute('nonce', nonce);
  el.textContent = css;
  return el;
}

/** `sha256-...` CSP hashes of style sources, for hash-based policies. */
export async function getAutoCompleteStyleHashes(
  styles: readonly string[],
): Promise<string[]> {
  const out: string[] = [];
  for (const css of styles) {
    const digest = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(css),
    );
    let bin = '';
    for (const b of new Uint8Array(digest)) bin += String.fromCharCode(b);
    out.push(`'sha256-${btoa(bin)}'`);
  }
  return out;
}
