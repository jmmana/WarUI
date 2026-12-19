/** Safe-by-default content handling for toasts: HTML allowlist and URL checks. */

export interface WarSanitizePolicy {
  /** Tag names that may stay. */
  allowedTags?: readonly string[];
  /** Attribute names that may stay on allowed tags. */
  allowedAttributes?: readonly string[];
  /** URL schemes allowed in `href`. Relative URLs are always fine. */
  allowedSchemes?: readonly string[];
  /** Name of a Trusted Types policy used to parse markup. */
  trustedTypesPolicyName?: string;
}

export interface WarSanitizeResult {
  node: HTMLElement;
  /** What was removed, for example `<script>` or `img[onerror]`. */
  removed: string[];
}

/** Custom sanitizer: gets markup, returns a string of safe markup or a Node. */
export type WarToastSanitizer = (html: string) => string | Node;

export const DEFAULT_TAGS: readonly string[] = [
  'a',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'small',
  'code',
  'kbd',
  'br',
  'p',
  'span',
  'ul',
  'ol',
  'li',
  'sub',
  'sup',
];
export const DEFAULT_ATTRIBUTES: readonly string[] = [
  'href',
  'title',
  'lang',
  'dir',
];
export const DEFAULT_SCHEMES: readonly string[] = [
  'http',
  'https',
  'mailto',
  'tel',
];

const DROP_WITH_CONTENT = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'template',
  'noscript',
  'svg',
  'math',
  'link',
  'meta',
  'base',
]);

/** True for relative URLs and for absolute ones whose scheme is allowed. */
export function isSafeUrl(
  value: string,
  schemes: readonly string[] = DEFAULT_SCHEMES,
): boolean {
  // Browsers ignore tabs, newlines and control characters inside a scheme.

  const clean = value.replace(/[\u0000- \u007f-\u009f]/g, '');
  if (!clean) return false;
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(clean);
  if (!match) return true;
  return schemes.includes(match[1]!.toLowerCase());
}

interface TrustedPolicy {
  createHTML(input: string): string;
}
const policies = new Map<string, TrustedPolicy | null>();

function trustedPolicy(name: string | undefined): TrustedPolicy | null {
  if (!name) return null;
  if (policies.has(name)) return policies.get(name) ?? null;
  const factory = (
    globalThis as unknown as {
      trustedTypes?: {
        createPolicy(
          name: string,
          rules: { createHTML(input: string): string },
        ): TrustedPolicy;
      };
    }
  ).trustedTypes;
  let policy: TrustedPolicy | null = null;
  try {
    policy =
      factory?.createPolicy(name, { createHTML: (input) => input }) ?? null;
  } catch {
    policy = null; // Name already taken or blocked by the page CSP.
  }
  policies.set(name, policy);
  return policy;
}

/**
 * Parses markup with the allowlist. Nothing is ever executed: parsing happens
 * in an inert document and the result is rebuilt from allowed pieces only.
 */
/** Copies allowed attributes from a source element onto a sanitized target element. */
function applyAllowedAttributes(
  source: Element,
  target: Element,
  name: string,
  attributes: Set<string>,
  schemes: readonly string[],
  removed: string[],
): void {
  for (const attr of Array.from(source.attributes)) {
    const key = attr.name.toLowerCase();
    const ok =
      attributes.has(key) &&
      !key.startsWith('on') &&
      (key !== 'href' || isSafeUrl(attr.value, schemes));
    if (ok) target.setAttribute(key, attr.value);
    else removed.push(`${name}[${key}]`);
  }
  if (name === 'a' && target.hasAttribute('href'))
    target.setAttribute('rel', 'noopener noreferrer');
}

export function sanitizeHtml(
  html: string,
  policy: WarSanitizePolicy = {},
  doc: Document = document,
): WarSanitizeResult {
  const tags = new Set(policy.allowedTags ?? DEFAULT_TAGS);
  const attributes = new Set(policy.allowedAttributes ?? DEFAULT_ATTRIBUTES);
  const schemes = policy.allowedSchemes ?? DEFAULT_SCHEMES;
  const removed: string[] = [];
  const trusted = trustedPolicy(policy.trustedTypesPolicyName);
  const parsed = new DOMParser().parseFromString(
    trusted ? trusted.createHTML(html) : html,
    'text/html',
  );
  const root = doc.createElement('span');
  const copy = (from: Node, into: Node): void => {
    for (const child of Array.from(from.childNodes)) {
      if (child.nodeType === 3) {
        into.appendChild(doc.createTextNode(child.textContent ?? ''));
        continue;
      }
      if (child.nodeType !== 1) continue;
      const source = child as Element;
      const name = source.localName;
      if (DROP_WITH_CONTENT.has(name)) {
        removed.push(`<${name}>`);
        continue;
      }
      if (!tags.has(name)) {
        removed.push(`<${name}>`);
        copy(source, into);
        continue;
      }
      const target = doc.createElement(name);
      applyAllowedAttributes(source, target, name, attributes, schemes, removed);
      copy(source, target);
      into.appendChild(target);
    }
  };
  copy(parsed.body, root);
  return { node: root, removed };
}
