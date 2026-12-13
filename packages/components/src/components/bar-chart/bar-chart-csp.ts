/** CSP helpers: nonce-carrying style elements and Trusted Types policy. */
export function createStyleElement(
  doc: Document,
  css: string,
  nonce: string | undefined,
  inject = true,
): HTMLStyleElement | undefined {
  if (!inject) return undefined;
  const style = doc.createElement('style');
  if (nonce) style.nonce = nonce;
  style.textContent = css;
  return style;
}

interface TrustedPolicy {
  createHTML(input: string): unknown;
}
interface TrustedFactory {
  createPolicy(name: string, rules: object): TrustedPolicy;
}

export interface HtmlResult {
  /** Trusted value or sanitised string, or undefined when the caller must use text. */
  html?: unknown;
  fallback: boolean;
  warning?: string;
}

/** Turns tooltip markup into a Trusted Types value; any failure falls back to text. */
export function trustedHtml(
  markup: string,
  options: {
    policyName?: string;
    sanitizer?: (html: string) => string;
    factory?: TrustedFactory;
  } = {},
): HtmlResult {
  const factory =
    options.factory ??
    (globalThis as { trustedTypes?: TrustedFactory }).trustedTypes;
  const clean = options.sanitizer ? options.sanitizer(markup) : markup;
  if (!factory) return { html: clean, fallback: false };
  try {
    const policy = factory.createPolicy(options.policyName ?? 'warui-chart', {
      createHTML: (s: string) => s,
    });
    return { html: policy.createHTML(clean), fallback: false };
  } catch {
    return {
      fallback: true,
      warning: `Trusted Types policy "${options.policyName ?? 'warui-chart'}" could not be created; using text.`,
    };
  }
}
