import type { PropertyDeclarations } from 'lit';

import { type WarStackI18n } from './stack-i18n.js';

import { flag, trueByDefault } from './stack-shared.js';

import { WarStackBaseVariantProperties } from './stack-base-variant-properties.js';

/** Alignment, divider, locale, announcement, accessibility and focus properties of the stack. */
export abstract class WarStackBaseLocaleProperties extends WarStackBaseVariantProperties {
  static override properties: PropertyDeclarations = {
    alignContent: { attribute: 'align-content', reflect: true },
    responsiveAlign: { attribute: 'responsive-align' },
    divider: { converter: flag, reflect: true },
    locale: { reflect: true },
    i18n: { attribute: false },
    isolateBidi: { converter: trueByDefault, attribute: 'isolate-bidi' },
    announceCountChanges: {
      converter: flag,
      attribute: 'announce-count-changes',
      reflect: true,
    },
    ariaRole: { attribute: 'aria-role', reflect: true },
    ariaLabel: { attribute: 'aria-label' },
    ariaLabelledby: { attribute: 'aria-labelledby' },
    rovingFocus: { converter: flag, attribute: 'roving-focus', reflect: true },
    localeStamp: { state: true },
    dividerStyle: { attribute: 'divider-style', reflect: true },
    theme: { reflect: true },
  };

  declare alignContent: string;
  declare responsiveAlign:
      | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
      | string
      | null;
  declare divider: boolean;
  declare locale: string | null;
  /** @type {WarStackI18n} */
  declare i18n: WarStackI18n | null;
  declare isolateBidi: boolean;
  declare announceCountChanges: boolean;
  declare ariaRole: string | null;
  declare ariaLabel: string | null;
  declare ariaLabelledby: string | null;
  declare rovingFocus: boolean;
  declare private localeStamp: number;
  declare dividerStyle: string;
  declare theme: string;

  constructor() {
    super();
    this.alignContent = 'stretch';
    this.responsiveAlign = null;
    this.divider = false;
    this.locale = null;
    this.i18n = null;
    this.isolateBidi = true;
    this.announceCountChanges = false;
    this.ariaRole = null;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.rovingFocus = false;
    this.localeStamp = 0;
    this.dividerStyle = 'solid';
    this.theme = 'auto';
  }
}
