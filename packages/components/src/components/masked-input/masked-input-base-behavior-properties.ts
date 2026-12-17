import { MaskedInputBaseMaskProperties } from './masked-input-base-mask-properties.js';
import type { WarMaskedInputCopyPolicy, WarMaskedInputStorage } from './masked-input-types.js';
import { segments, pseudo } from './masked-input-format.js';
import { locked } from './masked-input-value.js';

/** Propiedades reactivas de edición, sugerencias, persistencia y accesibilidad de `WarMaskedInput`. */
export class MaskedInputBaseBehaviorProperties extends MaskedInputBaseMaskProperties {
  static override properties = {
    ...MaskedInputBaseMaskProperties.properties,
    visibleChars: { type: Number, attribute: 'visible-chars' },
    copyPolicy: { attribute: 'copy-policy' },
    lockedUntil: { type: Number, attribute: 'locked-until' },
    suggestFix: { attribute: false },
    preview: {},
    palette: { reflect: true },
    calendar: {},
    timeZone: { attribute: 'time-zone' },
    remainingMessages: { attribute: false },
    pseudoLocale: { type: Boolean, attribute: 'pseudo-locale' },
    labelWritingMode: { attribute: 'label-writing-mode', reflect: true },
    layout: { reflect: true },
    align: { reflect: true },
    tabularNums: { type: Boolean, attribute: 'tabular-nums', reflect: true },
    feedbackAnimation: { attribute: 'feedback-animation', reflect: true },
    motion: { reflect: true },
    autoWidth: { type: Boolean, attribute: 'auto-width', reflect: true },
    describe: { type: Boolean },
    announceLevel: { attribute: 'announce-level' },
    persistKey: { attribute: 'persist-key' },
    draftTtl: { type: Number, attribute: 'draft-ttl' },
    draftStorage: { attribute: false },
    debug: { type: Boolean },
    escapeReverts: { type: Boolean, attribute: 'escape-reverts' },
    clock: { attribute: false },
    spoken: { state: true },
    seconds: { state: true },
  };

  /** While not focused, only this many final characters are readable. */
  declare visibleChars: number | undefined;

  declare copyPolicy: WarMaskedInputCopyPolicy;

  /** Epoch milliseconds until which the host locked the field. */
  declare lockedUntil: number | undefined;

  declare suggestFix: ((value: string, raw: string) => string) | undefined;

  /** Template with `{value}`, `{raw}` and `{typed}`, shown under the field. */
  declare preview: string;

  /** Colours the boxes of each group with a colour-blind safe palette. */
  declare palette: '' | 'categorical' | 'sequential' | 'diverging';

  /** Calendar used by the `{date}` token of `preview`, such as `islamic`. */
  declare calendar: string;

  declare timeZone: string;

  /** Plural forms of the characters left, e.g. `{ one: '{count} left' }`. */
  declare remainingMessages:
    Partial<Record<Intl.LDMLPluralRule, string>> | undefined;

  /** Lengthens and brackets own texts, to find clipping before translating. */
  declare pseudoLocale: boolean;

  /** Writing mode of the label and the hint texts. */
  declare labelWritingMode: '' | 'vertical-rl' | 'vertical-lr';

  declare layout: '' | 'boxes' | 'segments';

  declare align: '' | 'start' | 'center' | 'end';

  declare tabularNums: boolean;

  declare feedbackAnimation: '' | 'shake' | 'pulse';

  declare motion: 'auto' | 'reduce' | 'full';

  declare autoWidth: boolean;

  /** Shows the mask explained in plain words. */
  declare describe: boolean;

  declare announceLevel: 'off' | 'polite';

  declare persistKey: string;

  declare draftTtl: number;

  declare draftStorage: WarMaskedInputStorage | undefined;

  declare debug: boolean;

  declare escapeReverts: boolean;

  /** Source of the current time, replaceable in tests. */
  declare clock: (() => number) | undefined;

  declare private spoken: string;

  declare private seconds: number;

  constructor() {
    super();
    this.copyPolicy = '';
    this.preview = '';
    this.palette = '';
    this.calendar = '';
    this.timeZone = '';
    this.pseudoLocale = false;
    this.labelWritingMode = '';
    this.layout = '';
    this.align = '';
    this.tabularNums = false;
    this.feedbackAnimation = '';
    this.motion = 'auto';
    this.autoWidth = false;
    this.describe = false;
    this.announceLevel = 'polite';
    this.persistKey = '';
    this.draftTtl = 86_400_000;
    this.debug = false;
    this.escapeReverts = false;
    this.spoken = '';
    this.seconds = 0;
  }
}
