import { parseBooleanAttribute, parseDefaultOnAttribute } from './rating-normalize.js';
import type { WarRatingI18n } from './rating-locale.js';
import type { PropertyDeclarations } from 'lit';
import { RatingBaseRender } from './rating-base-render.js';

/** Locale, accessibility, motion and internal state properties of the rating.
 *
 * @attr {string} aria-label - Accessible name of the rating group.
 * @attr {string} aria-labelledby - Id(s) of the element(s) that name the group; wins over `aria-label`.
 * @attr {boolean} announce-change - Announces the new value politely through a live region. Defaults to `false`.
 * @attr {boolean} animated - Set `false` for instant hover and fill transitions. Defaults to `true`.
 * @attr {boolean} respect-reduced-motion - Follows `prefers-reduced-motion`. Defaults to `true`.
 * @attr {string} locale - BCP 47 tag for strings and number formats. Order: `locale`, `i18n.locale`, `WarUIConfig.locale`, the nearest `lang` ancestor, `en`. Regional tags use their base dictionary (`es-MX` uses `es`); unsupported tags fall back to English text. `lang` and `dir` changes on the page are observed while mounted and never reset the value.
 * @attr {boolean} respect-reduced-motion - Honour `prefers-reduced-motion` (default: `WarUIConfig.respectReducedMotion`, then true).
 * @prop {WarRatingI18n} i18n - Partial override of the built-in strings (`ratingField`, `ratingValue`, `ratingValueLabel`, `ratingScore`, `ratingRequired`).
 */
export abstract class RatingBaseStateProperties extends RatingBaseRender {
  static override properties: PropertyDeclarations = {
    locale: { reflect: false },

    i18n: { attribute: false },

    ariaLabel: { attribute: 'aria-label' },

    ariaLabelledby: { attribute: 'aria-labelledby' },

    announceChange: {
      attribute: 'announce-change',
      converter: parseBooleanAttribute,
    },

    respectReducedMotion: {
      attribute: 'respect-reduced-motion',
      converter: {
        fromAttribute: (value: string | null) =>
          value === null ? undefined : value !== 'false',
      },
    },

    animated: { converter: parseDefaultOnAttribute },

    hover: { state: true },

    reduced: { state: true },

    stamp: { state: true },
  };


  /** BCP 47 tag; see the `locale` attribute for the resolution order. */
  declare locale: string;

  /** Partial override of the built-in strings. */
  declare i18n: WarRatingI18n | null;

  /** Accessible name of the group (`aria-label`). */
  declare ariaLabel: string | null;

  /** Id(s) of the element(s) naming the group (`aria-labelledby`). */
  declare ariaLabelledby: string | null;

  /** Announce value changes through a polite live region. */
  declare announceChange: boolean;

  /** `undefined` follows `WarUIConfig.respectReducedMotion`, then `true`. */
  declare respectReducedMotion: boolean | undefined;

  /** `false` makes hover and fill transitions instant. */
  declare animated: boolean;

  declare private hover: number | null;

  declare private reduced: boolean;

  declare private stamp: number;

  constructor() {
    super();
    this.locale = '';
    this.i18n = null;
    this.ariaLabel = null;
    this.ariaLabelledby = null;
    this.announceChange = false;
    this.respectReducedMotion = undefined;
    this.animated = true;
    this.hover = null;
    this.reduced = false;
    this.stamp = 0;
  }

}
