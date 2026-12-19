import type { PropertyDeclarations } from 'lit';

import { flag } from './stack-shared.js';

import { WarStackBaseSizeProperties } from './stack-base-size-properties.js';

/** Axis, gap, wrap and responsive properties of the stack. */
export abstract class WarStackBaseAxisProperties extends WarStackBaseSizeProperties {
  static override properties: PropertyDeclarations = {
    axis: { reflect: true },
    gap: { reflect: true },
    rowGap: { attribute: 'row-gap', reflect: true },
    columnGap: { attribute: 'column-gap', reflect: true },
    wrap: { converter: flag, reflect: true },
    wrapReverse: { converter: flag, attribute: 'wrap-reverse', reflect: true },
    responsiveAxis: { attribute: 'responsive-axis' },
    responsiveGap: { attribute: 'responsive-gap' },
    responsiveWrap: { attribute: 'responsive-wrap' },
    responsiveJustify: { attribute: 'responsive-justify' },
    breakpoints: { attribute: 'breakpoints' },
    responsiveBasis: { attribute: 'responsive-basis', reflect: true },
  };

  declare axis: string;
  declare gap: string | number | null;
  declare rowGap: string | number | null;
  declare columnGap: string | number | null;
  declare wrap: boolean;
  declare wrapReverse: boolean;
  declare responsiveAxis:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare responsiveGap:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare responsiveWrap:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | boolean
    | null;
  declare responsiveJustify:
    | { base?: string; sm?: string; md?: string; lg?: string; xl?: string }
    | string
    | null;
  declare breakpoints:
    | {
        sm?: string | number;
        md?: string | number;
        lg?: string | number;
        xl?: string | number;
      }
    | string
    | null;
  declare responsiveBasis: string;

  constructor() {
    super();
    this.axis = 'column';
    this.gap = null;
    this.rowGap = null;
    this.columnGap = null;
    this.wrap = false;
    this.wrapReverse = false;
    this.responsiveAxis = null;
    this.responsiveGap = null;
    this.responsiveWrap = null;
    this.responsiveJustify = null;
    this.breakpoints = null;
    this.responsiveBasis = 'viewport';
  }
}
