import { noChange } from 'lit';
import {
  directive,
  Directive,
  PartType,
  type AttributePart,
  type PartInfo,
} from 'lit/directive.js';

export type CssomStyleInfo = Readonly<
  Record<string, string | number | undefined | null>
>;

const text = (info: CssomStyleInfo) =>
  Object.entries(info)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([name, value]) => `${name}:${String(value)}`)
    .join(';');

/**
 * Like Lit's `styleMap`, but the client writes the properties through the
 * style object and never through the `style` attribute. A page with a strict
 * Content-Security-Policy (`style-src` without `unsafe-inline`) blocks the
 * attribute, but allows the style object. Server output still carries the
 * properties as text.
 */
class CssomStyleDirective extends Directive {
  private applied = new Set<string>();

  constructor(info: PartInfo) {
    super(info);
    if (info.type !== PartType.ATTRIBUTE || info.name !== 'style')
      throw new Error('cssomStyle only works in the style attribute');
  }

  render(info: CssomStyleInfo): string {
    return text(info);
  }

  override update(part: AttributePart, [info]: [CssomStyleInfo]) {
    const style = part.element.style;
    for (const name of this.applied)
      if (info[name] === undefined || info[name] === null) {
        style.removeProperty(name);
        this.applied.delete(name);
      }
    for (const [name, value] of Object.entries(info)) {
      if (value === undefined || value === null) continue;
      this.applied.add(name);
      style.setProperty(name, String(value));
    }
    return noChange;
  }
}

export const cssomStyle = directive(CssomStyleDirective);

/** Splits CSS text such as `fill:red;stroke:var(--a, 1px)` into properties. */
export function parseCssText(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  let depth = 0;
  let current = '';
  const flush = () => {
    const at = current.indexOf(':');
    if (at > 0) out[current.slice(0, at).trim()] = current.slice(at + 1).trim();
    current = '';
  };
  for (const char of text) {
    if (char === '(') depth++;
    if (char === ')') depth--;
    if (char === ';' && depth === 0) flush();
    else current += char;
  }
  flush();
  return out;
}

/** `cssomStyle` for CSS text, so existing style strings avoid the attribute. */
export const cssomText = (text: string) => cssomStyle(parseCssText(text));
