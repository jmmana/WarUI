/** Safety helpers for content that comes from users. */
const tags = ['b', 'i', 'em', 'strong', 'br', 'span', 'small'];
const attributes = ['class', 'title'];

export interface WarBarChartSanitizeOptions {
  tags?: string[];
  attributes?: string[];
  /** Replaces the built-in cleaning. */
  sanitizer?: (html: string) => DocumentFragment;
  onRemove?: (removed: { type: 'element' | 'attribute'; name: string }) => void;
}

/**
 * Parses HTML in an inert document and copies only allowed elements and
 * attributes. Scripts, handlers, styles and URLs never survive.
 */
export function sanitizeChartHtml(
  source: string,
  options: WarBarChartSanitizeOptions = {},
): DocumentFragment {
  if (options.sanitizer) return options.sanitizer(source);
  const allowed = new Set(options.tags ?? tags);
  for (const unsafe of ['script', 'style', 'iframe', 'object', 'embed'])
    allowed.delete(unsafe);
  const kept = (options.attributes ?? attributes).filter(
    (name) => !/^(on|style$|href$|src|xlink|action|formaction)/i.test(name),
  );
  const parsed = new DOMParser().parseFromString(source, 'text/html');
  const out = document.createDocumentFragment();
  const copy = (from: Node, to: Node) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE)
        to.appendChild(document.createTextNode(node.textContent ?? ''));
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const element = node as Element;
      const name = element.tagName.toLowerCase();
      if (!allowed.has(name)) {
        options.onRemove?.({ type: 'element', name });
        continue;
      }
      const clean = document.createElement(name);
      for (const { name: attribute, value } of element.attributes) {
        if (kept.includes(attribute)) clean.setAttribute(attribute, value);
        else options.onRemove?.({ type: 'attribute', name: attribute });
      }
      copy(element, clean);
      to.appendChild(clean);
    }
  };
  copy(parsed.body, out);
  return out;
}

/** The URL when it is relative, http, https or mailto; otherwise undefined. */
export function safeLinkUrl(
  url: string,
  base = 'https://example.invalid/',
): string | undefined {
  try {
    const { protocol } = new URL(url, base);
    return ['http:', 'https:', 'mailto:'].includes(protocol) ? url : undefined;
  } catch {
    return undefined;
  }
}
