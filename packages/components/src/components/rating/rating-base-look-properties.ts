import type { RatingIconPreset, WarRatingTheme, WarRatingDensity } from './rating-types.js';
import type { PropertyDeclarations } from 'lit';
import { RatingBaseStateProperties } from './rating-base-state-properties.js';

/** Icon, label, theme and density properties of the rating.
 *
 * @attr {WarRatingTheme} theme - `auto | light | dark | high-contrast`. `auto` follows `[data-theme]`, `.dark` ancestors and `prefers-color-scheme`. Never changes `value`.
 * @attr {WarRatingDensity} density - `compact | comfortable | spacious`. Without it, the nearest `data-war-density` region, then `WarUIConfig.density`, then `comfortable`.
 * @attr {boolean} unstyled - Drops the default icon colours and surface skin; state, keyboard, ARIA and events stay.
 * @attr {string} label-format - Readout template with `{value}` and `{max}` (property: also a function). Tooltips win when present.
 */
export abstract class RatingBaseLookProperties extends RatingBaseStateProperties {
  static override properties: PropertyDeclarations = {
    icon: { reflect: true },

    tooltips: { attribute: false },

    showLabel: { type: Boolean, attribute: 'show-label' },

    labelFormat: { attribute: 'label-format' },

    theme: { reflect: true },

    density: { reflect: true },

    unstyled: { type: Boolean, reflect: true },

    customIcon: { state: true },

    required: { type: Boolean, reflect: true },

    invalid: { type: Boolean, reflect: true },

    getItemLabel: { attribute: false },
  };


  declare icon: RatingIconPreset;

  declare tooltips: string[] | null;

  declare showLabel: boolean;

  /** Readout template (`{value}` / `{max}`) or function; tooltips win when present. */
  declare labelFormat: string | ((value: number, max: number) => string) | null;

  declare theme: WarRatingTheme;

  declare density: WarRatingDensity | undefined;

  declare unstyled: boolean;

  declare private customIcon: Element | null;

  declare required: boolean;

  declare invalid: boolean;

  /** Custom accessible label per step; empty or throwing falls back to the default. */
  declare getItemLabel:
    ((step: number, max: number, locale: string) => string) | null;

  constructor() {
    super();
    this.icon = 'star';
    this.tooltips = [];
    this.showLabel = false;
    this.labelFormat = null;
    this.theme = 'auto';
    this.density = undefined;
    this.unstyled = false;
    this.customIcon = null;
    this.required = false;
    this.invalid = false;
    this.getItemLabel = null;
  }

}
