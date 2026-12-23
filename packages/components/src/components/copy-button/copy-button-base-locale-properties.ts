import type { PropertyDeclarations } from 'lit';
import { parseNormalizedNumber } from './copy-i18n.js';
import { CopyStatusPropertiesBase } from './copy-button-base-status-properties.js';

/** Declares the locale, number, date, direction and layout properties of the copy button. */
export class CopyLocalePropertiesBase extends CopyStatusPropertiesBase {
  static override properties: PropertyDeclarations = {
    locale: { reflect: true },
    numberFormat: { attribute: false },
    numberingSystem: { attribute: 'numbering-system', reflect: true },
    date: { reflect: true },
    dateFormat: { attribute: false },
    calendar: { reflect: true },
    timeZone: { attribute: 'time-zone', reflect: true },
    currency: { reflect: true },
    unit: { reflect: true },
    unitSystem: { attribute: 'unit-system', reflect: true },
    numericValue: {
      attribute: 'numeric-value',
      reflect: true,
      converter: {
        fromAttribute: (text: string | null): number | undefined =>
          text === null ? undefined : parseNormalizedNumber(text),
        toAttribute: (val: unknown): string | null =>
          typeof val === 'number' && Number.isFinite(val) ? String(val) : null,
      },
    },
    bidi: { reflect: true },
    abbreviate: { type: Number, reflect: true },
    truncateMiddle: {
      type: Number,
      attribute: 'truncate-middle',
      reflect: true,
    },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale', reflect: true },
    writingMode: { attribute: 'writing-mode', reflect: true },
    lineHeight: { attribute: 'line-height', reflect: true },
    sortValues: { type: Boolean, attribute: 'sort-values', reflect: true },
    collator: { attribute: false },
    messages: { attribute: false },
    partsVisible: { state: true },
    compactLayout: { state: true },
    lazyPlaceholder: { state: true },
    summaryNotice: { state: true },
    diagnosticsOpen: { state: true },
  };

  declare locale: string | undefined;

  declare numberFormat: Intl.NumberFormatOptions | undefined;

  declare numberingSystem: string | undefined;

  declare date: string | undefined;

  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare currency: string | undefined;

  declare unit: string | undefined;

  declare unitSystem: 'metric' | 'imperial' | undefined;

  declare numericValue: number | undefined;

  declare bidi: 'isolate' | 'plaintext' | 'none';

  declare abbreviate: number | undefined;

  declare truncateMiddle: number | undefined;

  declare pseudoLocale: boolean;

  declare writingMode: 'horizontal-tb' | 'vertical-rl' | 'vertical-lr';

  declare lineHeight: string | undefined;

  declare sortValues: boolean;

  declare collator: Intl.CollatorOptions | undefined;

  declare messages: Readonly<Record<string, unknown>> | undefined;

  declare protected partsVisible: boolean;

  declare protected compactLayout: boolean;

  declare protected lazyPlaceholder: string;

  declare protected summaryNotice: string;

  declare protected diagnosticsOpen: boolean;

  constructor() {
    super();
    this.bidi = 'isolate';
    this.pseudoLocale = false;
    this.writingMode = 'horizontal-tb';
    this.sortValues = false;
    this.partsVisible = true;
    this.compactLayout = false;
    this.lazyPlaceholder = '';
    this.summaryNotice = '';
    this.diagnosticsOpen = false;
  }
}
