import { type WarEmptyStateMessages } from './empty-state-messages.js';
import { type PropertyDeclarations } from 'lit';
import { EmptyStateBehaviorProperties } from './empty-state-behavior-properties.js';

/** Locale and formatting properties of the empty state. */
export class EmptyStateLocaleProperties extends EmptyStateBehaviorProperties {
  static override properties: PropertyDeclarations = {
    dir: { type: String, reflect: true },
    lang: { type: String, reflect: true },
    locale: { type: String },
    messages: { attribute: false },
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    calendar: { type: String },
    timeZone: { type: String, attribute: 'time-zone' },
    relativeDate: { type: Boolean, attribute: 'relative-date' },
    bidi: { type: Boolean },
    abbreviate: { type: Number },
    numberingSystem: { type: String, attribute: 'numbering-system' },
    collator: { attribute: false },
  };

  /** Locale override for both message selection and formatting. */
  declare locale: string | undefined;

  /** Built-in copy overrides, with typed placeholders and plural/select rules. */
  declare messages: WarEmptyStateMessages | undefined;

  /** Formatting options for numeric labels. */
  declare numberFormat: Intl.NumberFormatOptions | undefined;

  /** Formatting options for absolute dates. */
  declare dateFormat: Intl.DateTimeFormatOptions | undefined;

  declare calendar: string | undefined;

  declare timeZone: string | undefined;

  declare relativeDate: boolean;

  /** Isolate directional user content, enabled by default. */
  declare bidi: boolean;

  /** Middle abbreviation limit for query and suggestion labels. */
  declare abbreviate: number | undefined;

  declare numberingSystem: string | undefined;

  /** Enable sorting of copied suggestions using the locale and these options. */
  declare collator: Intl.CollatorOptions | undefined;

  constructor() {
    super();
    this.bidi = true;
    this.relativeDate = false;
  }
}
