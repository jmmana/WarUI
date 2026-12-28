/** Cleans SVG that comes from the application before it goes into an export. */

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The elements that draw. Anything else, scripts and animations included, is dropped. */
const DRAWING = new Set(
  (
    'svg g defs symbol use path rect circle ellipse line polyline polygon text tspan textPath title desc ' +
    'linearGradient radialGradient stop pattern clipPath mask marker image filter feBlend feColorMatrix ' +
    'feComposite feDropShadow feFlood feGaussianBlur feMerge feMergeNode feMorphology feOffset'
  ).split(' '),
);

/** CSS functions that take an address as a plain string, with no `url()`. */
const STRING_ADDRESS = /(image-set|image|src|filter|cross-fade)\(/i;

/** Whether an attribute could run code or load something from outside the file. */
function isUnsafe(element: Element, name: string, value: string): boolean {
  if (/^on/i.test(name) || name === 'xml:base') return true;
  // CSS escapes and at-rules hide links from the checks below.
  if (value.includes('\\') || (name === 'style' && value.includes('@')))
    return true;
  if (name === 'src' || name === 'href' || name.endsWith(':href'))
    return !(
      element.localName === 'use' ? /^\s*#/ : /^\s*(#|data:image\/)/i
    ).test(value);
  if (STRING_ADDRESS.test(value)) return true;
  return /url\(\s*(?!["']?\s*(#|data:image\/))/i.test(value);
}

/** Removes the elements and attributes an export must not carry. */
function handleUnsafeContent(root: Element): void {
  for (const element of [root, ...root.querySelectorAll('*')]) {
    if (element.namespaceURI !== SVG_NS || !DRAWING.has(element.localName)) {
      element.remove();
      continue;
    }
    for (const { name, value } of [...element.attributes])
      if (isUnsafe(element, name, value)) element.removeAttribute(name);
  }
}

/** A `g` holding the safe part of the given markup or element, or nothing. */
export function createSafeSvg(source: unknown): Element | undefined {
  const text =
    typeof source === 'string'
      ? source
      : source instanceof Element
        ? new XMLSerializer().serializeToString(source)
        : '';
  if (!text.trim()) return undefined;
  const parsed = new DOMParser().parseFromString(
    `<g xmlns="${SVG_NS}" xmlns:xlink="http://www.w3.org/1999/xlink">${text}</g>`,
    'image/svg+xml',
  );
  if (parsed.getElementsByTagName('parsererror').length) return undefined;
  const root = parsed.documentElement;
  handleUnsafeContent(root);
  return root.childElementCount ? root : undefined;
}
