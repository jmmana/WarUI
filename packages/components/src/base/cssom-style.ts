import { noChange, type AttributePart } from 'lit';
import {
  Directive,
  directive,
  PartType,
  type Part,
  type PartInfo,
} from 'lit/directive.js';

/**
 * Like Lit's `styleMap`, but it never writes the `style` attribute: values go through
 * `style.setProperty()` (the CSSOM), which a strict `style-src 'self'` policy allows.
 */
class CssomStyleDirective extends Directive {
  private previous = new Set<string>();

  constructor(info: PartInfo) {
    super(info);
    if (info.type !== PartType.ATTRIBUTE || info.name !== 'style')
      throw new Error('cssomStyle only supports the style attribute');
  }

  render(styles: Readonly<Record<string, string | number | undefined>>) {
    void styles;
    return noChange;
  }

  override update(
    part: Part,
    [styles]: [Readonly<Record<string, string | number | undefined>>],
  ) {
    const { style } = (part as AttributePart).element;
    for (const name of this.previous)
      if (!(name in styles)) style.removeProperty(name);
    this.previous = new Set();
    for (const [name, value] of Object.entries(styles)) {
      if (value === undefined || value === '') {
        style.removeProperty(name);
        continue;
      }
      this.previous.add(name);
      style.setProperty(name, String(value));
    }
    return noChange;
  }
}

export const cssomStyle = directive(CssomStyleDirective);
