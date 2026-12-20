import type { PropertyDeclarations } from 'lit';
import { ButtonGroupActionPropertiesBase } from './button-group-base-action-properties.js';

/** Declares the locale, number, date, direction and message properties of the button group. */
export class ButtonGroupLocalePropertiesBase extends ButtonGroupActionPropertiesBase {
  static override properties: PropertyDeclarations = {
    locale: { reflect: true },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    bidi: { reflect: true },
    isolate: {
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    abbreviate: { type: Number, reflect: true },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { attribute: 'line-height', reflect: true },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    collator: { attribute: false },
    messages: { attribute: false },
  };

  declare locale: string | undefined;

  declare numberingSystem: string | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare unitSystem: 'metric' | 'imperial' | undefined;

  declare bidi: 'isolate' | 'plaintext' | 'none';

  declare isolate: boolean;

  declare abbreviate: number | undefined;

  declare pseudoLocale: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare lineHeight: string | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare collator: Intl.CollatorOptions | undefined;

  declare messages: Record<string, unknown>;

  constructor() {
    super();
    this.bidi = 'isolate';
    this.isolate = true;
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
  }
}
