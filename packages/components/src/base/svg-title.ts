/**
 * `<title>` of an SVG shape that can also be rendered on a server. The server
 * renderer reads `<title>` as raw text and throws on a binding inside it, so
 * the text goes into the template itself.
 */
import { nothing, svg, type SVGTemplateResult } from 'lit';

/** Templates by markup: the same text keeps the same nodes between renders. */
const templates = new Map<string, TemplateStringsArray>();

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
};

const formatEscaped = (value: string): string =>
  value.replace(/[&<>"]/g, (char) => entities[char]!);

/** As a child binding would write it: empty for no value, else its text. */
const formatText = (value: unknown): string => {
  if (value === null || value === undefined || value === nothing) return '';
  const text = value as string | number;
  return String(text);
};

/** Renders a `<title>` holding the text, escaped, with an optional id. */
export function renderSvgTitle(text: unknown, id?: string): SVGTemplateResult {
  const attribute = id === undefined ? '' : ` id="${formatEscaped(id)}"`;
  const markup = `<title${attribute}>${formatEscaped(formatText(text))}</title>`;
  let strings = templates.get(markup);
  if (!strings) {
    // Titles of changing values must not pile up.
    if (templates.size >= 500) templates.clear();
    strings = Object.assign([markup], {
      raw: [markup],
    });
    templates.set(markup, strings);
  }
  return svg(strings);
}
