import type { PropertyDeclarations } from 'lit';

import { WarChartElement } from '../chart-kit/chart-element.js';

import { type WarWordCloudPalette, type WarWordCloudHoverEffect, type WarWordCloudVariant, type WarWordCloudWord } from './word-cloud-types.js';

/** Palette, contrast, color function, decorator, hover, variant and edit properties of the word cloud. */
export abstract class WarWordCloudBaseColorProperties extends WarChartElement {
  static override properties: PropertyDeclarations = {
    palette: { type: String },
    enforceContrast: { type: Boolean, attribute: 'enforce-contrast' },
    minContrastRatio: { type: Number, attribute: 'min-contrast-ratio' },
    contrastBackground: { attribute: 'contrast-background' },
    colorFn: { attribute: false },
    wordDecorator: { attribute: false },
    showDelta: { type: Boolean, attribute: 'show-delta' },
    hoverEffect: { type: String, attribute: 'hover-effect', reflect: true },
    variant: { type: String, reflect: true },
    readOnly: { type: Boolean, attribute: 'read-only' },
    linked: { type: Boolean, reflect: true },
    editVersion: { state: true },
  };

  declare palette: WarWordCloudPalette;
  /** Darken or lighten word colours that are literal values until they reach `minContrastRatio` on `contrastBackground`. */
    declare enforceContrast: boolean;
  declare minContrastRatio: number;
  /** The surface the words are drawn on, for example `rgb(255, 255, 255)`. */
    declare contrastBackground: string;
  declare colorFn:
      ((word: WarWordCloudWord, index: number) => string) | undefined;
  declare wordDecorator: ((word: WarWordCloudWord) => string) | undefined;
  declare showDelta: boolean;
  declare hoverEffect: WarWordCloudHoverEffect;
  declare variant: WarWordCloudVariant;
  /** Words can be hovered but not selected or opened. */
    declare readOnly: boolean;
  declare linked: boolean;
  declare private editVersion: number;

  constructor() {
    super();
    this.palette = 'default';
    this.enforceContrast = false;
    this.minContrastRatio = 4.5;
    this.contrastBackground = '';
    this.showDelta = false;
    this.hoverEffect = 'highlight';
    this.variant = 'default';
    this.readOnly = false;
    this.linked = false;
    this.editVersion = 0;
  }
}
