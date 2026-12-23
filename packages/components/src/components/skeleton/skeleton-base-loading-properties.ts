import { BOOLEAN_TEXT, TRUE_BY_DEFAULT } from './skeleton-converters.js';
import { DEFAULT_FADE_MS } from './skeleton-loading.js';
import type { PropertyDeclarations } from 'lit';
import { SkeletonBaseLineProperties } from './skeleton-base-line-properties.js';

/** Loading, timing, variant and size properties of the skeleton. */
export abstract class SkeletonBaseLoadingProperties extends SkeletonBaseLineProperties {
  static override properties: PropertyDeclarations = {
    loading: { converter: BOOLEAN_TEXT, reflect: true },

    minDuration: { type: Number, attribute: 'min-duration', reflect: true },

    delay: { type: Number, reflect: true },

    fadeDuration: { type: Number, attribute: 'fade-duration', reflect: true },

    animated: { converter: TRUE_BY_DEFAULT },

    variant: { reflect: true },

    lines: { type: Number, reflect: true },

    width: { reflect: true },

    height: { reflect: true },

    count: { type: Number, reflect: true },

    lastLineWidth: { attribute: 'last-line-width', reflect: true },
  };



  declare loading: boolean;

  declare minDuration: number;

  declare delay: number;

  declare fadeDuration: number;

  declare animated: boolean;

  declare variant: string;

  declare lines: number;

  declare width: string | undefined;

  declare height: string | undefined;

  declare count: number;

  declare lastLineWidth: string | undefined;

  constructor() {
    super();
    this.loading = false;
    this.minDuration = 0;
    this.delay = 0;
    this.fadeDuration = DEFAULT_FADE_MS;
    this.animated = true;
    this.variant = 'text';
    this.lines = 3;
    this.count = 1;
  }

}
