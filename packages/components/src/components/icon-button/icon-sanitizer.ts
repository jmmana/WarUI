/**
 * Safe handling of untrusted icon input.
 *
 * - `sanitizeSvg` never assigns untrusted text to `innerHTML` of a live
 *   element. The string is parsed by `DOMParser` into an inert document
 *   (no scripts run, no resources load) and a NEW tree is built from an
 *   allow-list of elements and attributes. Anything else is dropped.
 * - `safeIconUrl` / `safeHref` decide which URLs may be used at all.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_MARKUP_LENGTH = 20_000;
const MAX_NODES = 400;
const MAX_ATTRIBUTE_LENGTH = 4_000;

/** Elements that may appear in an icon. `script`, `style`, `use`, `image`, `foreignObject`, animation elements are NOT allowed. */
const ALLOWED_ELEMENTS: ReadonlySet<string> = new Set([
  'svg',
  'g',
  'path',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'rect',
  'defs',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'mask',
  'title',
  'desc',
]);

/** Presentation and geometry attributes. Event handlers, `style`, `class`, `href` and `xlink:*` are NOT allowed. */
const ALLOWED_ATTRIBUTES: ReadonlySet<string> = new Set([
  'viewbox',
  'preserveaspectratio',
  'width',
  'height',
  'd',
  'points',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-miterlimit',
  'stroke-dasharray',
  'stroke-dashoffset',
  'fill-rule',
  'clip-rule',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'transform',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'clippathunits',
  'maskunits',
  'id',
  'clip-path',
  'mask',
]);

/** Attributes that may reference a local `#id` through `url(#id)`. */
const REFERENCE_ATTRIBUTES: ReadonlySet<string> = new Set([
  'fill',
  'stroke',
  'clip-path',
  'mask',
]);

function safeAttributeValue(name: string, value: string): boolean {
  if (value.length > MAX_ATTRIBUTE_LENGTH) return false;
  const text = value.replace(/[\u0000-\u001f\u007f\s]+/g, '').toLowerCase();
  if (/[<>&\\]/.test(text)) return false;
  if (/(javascript|data|vbscript|file|blob|https?):/.test(text)) return false;
  if (text.includes('url(')) {
    return REFERENCE_ATTRIBUTES.has(name) && /^url\(#[\w-]+\)$/.test(text);
  }
  return !/expression\(|@import/.test(text);
}

/** Matches a normalised, already-built node count against the limit. */
function copyNode(
  source: Element,
  doc: Document,
  budget: { left: number },
): Element | null {
  if (budget.left-- <= 0) return null;
  const target = doc.createElementNS(
    SVG_NS,
    source.localName.toLowerCase() === 'svg' ? 'svg' : source.localName,
  );
  for (const attribute of Array.from(source.attributes)) {
    const name = attribute.name.toLowerCase();
    if (
      attribute.namespaceURI === null &&
      ALLOWED_ATTRIBUTES.has(name) &&
      safeAttributeValue(name, attribute.value)
    ) {
      target.setAttribute(attribute.name, attribute.value);
    }
  }
  for (const child of Array.from(source.childNodes)) {
    if (child.nodeType === 3) {
      // Text is only meaningful inside <title>/<desc>; it is inserted as a text node, never parsed.
      if (source.localName === 'title' || source.localName === 'desc') {
        target.append(doc.createTextNode(child.textContent ?? ''));
      }
    } else if (
      child.nodeType === 1 &&
      (child as Element).namespaceURI === SVG_NS &&
      ALLOWED_ELEMENTS.has((child as Element).localName.toLowerCase())
    ) {
      const copy = copyNode(child as Element, doc, budget);
      if (!copy) return null;
      target.append(copy);
    }
    // Everything else (scripts, comments, foreign elements, unknown tags) is dropped.
  }
  return target;
}

/**
 * Parses untrusted SVG markup and returns a new, sanitised `<svg>` element
 * owned by `doc`, or `null` when the input is not usable SVG (empty, too large,
 * not an `<svg>` root, too many nodes). The result has `aria-hidden="true"`
 * and `focusable="false"`; it never contains scripts, event handlers, `style`,
 * `<use>`, `<foreignObject>`, `<image>` or non-local URLs.
 */
export function sanitizeSvg(
  markup: unknown,
  doc: Document = document,
): SVGElement | null {
  if (typeof markup !== 'string') return null;
  const text = markup.trim();
  if (!text || text.length > MAX_MARKUP_LENGTH) return null;
  const Parser = doc.defaultView?.DOMParser ?? globalThis.DOMParser;
  if (!Parser) return null;
  let root: Element | null;
  try {
    const inert = new Parser().parseFromString(text, 'text/html');
    root = inert.body.firstElementChild;
  } catch {
    return null;
  }
  if (
    !root ||
    root.localName !== 'svg' ||
    root.namespaceURI !== SVG_NS ||
    root.nextElementSibling
  ) {
    return null;
  }
  const clean = copyNode(root, doc, { left: MAX_NODES });
  if (!clean) return null;
  clean.setAttribute('aria-hidden', 'true');
  clean.setAttribute('focusable', 'false');
  return clean as SVGElement;
}

const RASTER_DATA_URL = /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i;

function parsesAs(value: string): URL | undefined {
  try {
    return new URL(value, 'http://war.invalid/');
  } catch {
    return undefined;
  }
}

/**
 * Returns `value` (trimmed) when it may be used as an icon or image URL, else
 * `undefined`. Allowed: relative URLs, `http:`, `https:` and `data:image/*`
 * (png, jpeg, gif, webp, avif, svg). URLs are only ever used as the `src` of an
 * `<img>`, which never runs scripts, even for SVG files. `javascript:`,
 * `data:text/html`, `blob:`, `file:` and every other scheme are rejected.
 */
export function safeIconUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  if (!url || url.length > 100_000) return undefined;
  const parsed = parsesAs(url);
  if (!parsed) return undefined;
  if (parsed.protocol === 'data:')
    return RASTER_DATA_URL.test(url) ? url : undefined;
  return parsed.protocol === 'http:' || parsed.protocol === 'https:'
    ? url
    : undefined;
}

/**
 * Returns `value` (trimmed) when it may be used as a link target: relative,
 * `http:`, `https:`, `mailto:` or `tel:`. Everything else (notably
 * `javascript:` and `data:`) yields `undefined`.
 */
export function safeHref(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const url = value.trim();
  const parsed = url ? parsesAs(url) : undefined;
  return parsed &&
    ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol)
    ? url
    : undefined;
}
