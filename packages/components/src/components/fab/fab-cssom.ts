import { noChange, type ElementPart } from 'lit';
import {
  Directive,
  directive,
  PartType,
  type PartInfo,
} from 'lit/directive.js';

/**
 * Like `styleMap`, but always writes through the CSSOM, so no `style` attribute
 * text is parsed and pages with a strict `style-src` policy keep the styles.
 */
class CssomDirective extends Directive {
  private written = new Set<string>();

  constructor(info: PartInfo) {
    super(info);
    if (info.type !== PartType.ELEMENT)
      throw new Error('cssom() must be used on an element');
  }

  render(styles: Readonly<Record<string, string>>): symbol {
    void styles;
    return noChange;
  }

  override update(
    part: ElementPart,
    [styles]: [Readonly<Record<string, string>>],
  ): symbol {
    const style = (part.element as HTMLElement).style;
    for (const name of this.written)
      if (!(name in styles)) style.removeProperty(name);
    this.written = new Set(Object.keys(styles));
    for (const [name, value] of Object.entries(styles))
      style.setProperty(name, value);
    return noChange;
  }
}

export const cssom = directive(CssomDirective);
