import { catalog } from './slider-constants.js';
import { SliderDiagnosticsApiBase } from './slider-base-diagnostics-api.js';
import { WarSlider } from './war-slider.js';

/** Declares the static form, attribute, message and portal-style members of the slider. */
export class SliderStaticApiBase extends SliderDiagnosticsApiBase {
  /** Getter so wrapper-gen does not force a string-only form value type. */
  static get formAssociated(): boolean {
    return true;
  }

  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'dir', 'empty-content'];
  }

  /** Registers custom messages globally for a locale on WarSlider. */
  static setMessages(
    locale: string,
    messages: Readonly<Record<string, unknown>>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  private static getPortalCssText(): string {
    const out: string[] = [];
    const walk = (styles: unknown): void => {
      if (!styles) return;
      if (Array.isArray(styles)) {
        for (const item of styles) walk(item);
      } else if (typeof styles === 'object' && 'cssText' in styles) {
        out.push(String((styles as { cssText: string }).cssText));
      }
    };
    walk(WarSlider.styles);
    return out.join('\n');
  }
}
