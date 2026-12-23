import { LINE_WIDTHS_CONVERTER, BOOLEAN_TEXT, RESPONSIVE_LINES_CONVERTER } from './skeleton-converters.js';
import type { ResponsiveLines } from './skeleton-loading.js';
import type { PropertyDeclarations } from 'lit';
import { SkeletonBaseLookProperties } from './skeleton-base-look-properties.js';

/** Line, bound, gap and responsive properties of the skeleton. */
export abstract class SkeletonBaseLineProperties extends SkeletonBaseLookProperties {
  static override properties: PropertyDeclarations = {
    lineHeight: { attribute: 'line-height', reflect: true },

    lineGap: { attribute: 'line-gap', reflect: true },

    lineWidths: { converter: LINE_WIDTHS_CONVERTER, attribute: 'line-widths' },

    inline: { converter: BOOLEAN_TEXT, reflect: true },

    maxWidth: { attribute: 'max-width', reflect: true },

    minWidth: { attribute: 'min-width', reflect: true },

    maxHeight: { attribute: 'max-height', reflect: true },

    minHeight: { attribute: 'min-height', reflect: true },

    gap: { reflect: true },

    responsiveLines: {
      converter: RESPONSIVE_LINES_CONVERTER,
      attribute: 'responsive-lines',
    },

    containerWidth: { state: true },
  };


  declare lineHeight: string | undefined;

  declare lineGap: string | undefined;

  declare lineWidths: string[] | undefined;

  declare inline: boolean;

  declare maxWidth: string | number | null | undefined;

  declare minWidth: string | number | null | undefined;

  declare maxHeight: string | number | null | undefined;

  declare minHeight: string | number | null | undefined;

  declare gap: string | number | null | undefined;

  declare responsiveLines: ResponsiveLines | string | undefined;

  declare private containerWidth: number;

  constructor() {
    super();
    this.inline = false;
    this.containerWidth = 0;
  }

}
