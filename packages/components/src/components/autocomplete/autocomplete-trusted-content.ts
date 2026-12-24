/** URL, style and Trusted Types helpers for apps. */
import type { AutoCompleteTrustedPolicy } from './autocomplete-security-policy.js';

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
