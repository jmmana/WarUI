import type { PropertyDeclarations } from 'lit';

import { type WarWordCloudLayoutMode } from './word-cloud-types.js';

import { WarWordCloudBaseColorProperties } from './word-cloud-base-color-properties.js';

/** Center, anchor word, font size and weight, line height, animation and seed properties of the word cloud. */
export abstract class WarWordCloudBaseFontProperties extends WarWordCloudBaseColorProperties {
  static override properties: PropertyDeclarations = {
    centerY: { type: Number, attribute: 'center-y' },
    anchorWord: { type: String, attribute: 'anchor-word' },
    minFontSize: { type: Number, attribute: 'min-font-size' },
    maxFontSize: { type: Number, attribute: 'max-font-size' },
    fontSizeStep: { type: Number, attribute: 'font-size-step' },
    minFontWeight: { type: Number, attribute: 'min-font-weight' },
    maxFontWeight: { type: Number, attribute: 'max-font-weight' },
    lineHeight: { type: Number, attribute: 'line-height' },
    fontFamily: { type: String, attribute: 'font-family' },
    animated: { type: Boolean, reflect: true },
    layoutMode: { type: String, attribute: 'layout-mode' },
    seed: { type: Number },
  };

  declare centerY: number;
  /** Word placed first, in the middle. */
    declare anchorWord: string;
  declare minFontSize: number;
  declare maxFontSize: number;
  declare fontSizeStep: number;
  declare minFontWeight: number;
  declare maxFontWeight: number;
  declare lineHeight: number;
  declare fontFamily: string;
  declare animated: boolean;
  declare layoutMode: WarWordCloudLayoutMode;
  declare seed: number;

  constructor() {
    super();
    this.centerY = 0;
    this.anchorWord = '';
    this.minFontSize = 12;
    this.maxFontSize = 56;
    this.fontSizeStep = 0;
    this.minFontWeight = 400;
    this.maxFontWeight = 700;
    this.lineHeight = 1.05;
    this.fontFamily = '';
    this.animated = false;
    this.layoutMode = 'unified';
    this.seed = 1;
  }
}
