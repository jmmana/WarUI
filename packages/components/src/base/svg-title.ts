/**
 * `<title>` of an SVG shape that can also be rendered on a server. The server
 * renderer reads `<title>` as raw text and throws on a binding inside it, so
 * the text goes into the template itself.
 */
import { svg, type SVGTemplateResult } from 'lit';

/** Templates by markup: the same text keeps the same nodes between renders. */
const templates = new Map<string, TemplateStringsArray>();

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

const formatEscaped = (value: unknown): string =>
  String(value ?? '').replace(/[&<>"]/g, (char) => entities[char]!);

/** Renders a `<title>` holding the text, escaped, with an optional id. */
export function renderSvgTitle(text: unknown, id?: string): SVGTemplateResult {
  const attribute = id === undefined ? '' : ` id="${formatEscaped(id)}"`;
  const markup = `<title${attribute}>${formatEscaped(text)}</title>`;
  let strings = templates.get(markup);
  if (!strings) {
    // Titles of changing values must not pile up.
    if (templates.size >= 500) templates.clear();
    strings = Object.assign([markup], {
      raw: [markup],
    }) as unknown as TemplateStringsArray;
    templates.set(markup, strings);
  }
  return svg(strings);
}
