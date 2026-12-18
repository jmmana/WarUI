import { BOOLEAN_TEXT } from './skeleton-converters.js';
import type { WarSkeletonTheme, WarSkeletonDensity } from './skeleton-theme.js';
import type { PropertyDeclarations } from 'lit';
import { SkeletonBaseStateProperties } from './skeleton-base-state-properties.js';

/** Ratio, animation, theme, color and behavior properties of the skeleton. */
export abstract class SkeletonBaseLookProperties extends SkeletonBaseStateProperties {
  static override properties: PropertyDeclarations = {
    aspectRatio: { attribute: 'aspect-ratio', reflect: true },

    animation: { reflect: true },

    theme: { reflect: true },

    density: { reflect: true },

    radius: { reflect: true },

    color: { reflect: true },

    highlightColor: { attribute: 'highlight-color', reflect: true },

    bordered: { converter: BOOLEAN_TEXT, reflect: true },

    unstyled: { converter: BOOLEAN_TEXT, reflect: true },

    group: { reflect: true },

    keepMounted: {
      converter: BOOLEAN_TEXT,
      attribute: 'keep-mounted',
      reflect: true,
    },
  };


  declare aspectRatio: string | undefined;

  declare animation: string;

  declare theme: WarSkeletonTheme | undefined;

  declare density: WarSkeletonDensity | undefined;

  declare radius: string | undefined;

  declare color: string | undefined;

  declare highlightColor: string | undefined;

  declare bordered: boolean;

  declare unstyled: boolean;

  declare group: string | undefined;

  declare keepMounted: boolean;

  constructor() {
    super();
    this.animation = 'wave';
    this.bordered = false;
    this.unstyled = false;
    this.keepMounted = false;
  }

}
