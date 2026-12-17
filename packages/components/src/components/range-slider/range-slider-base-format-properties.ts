import type { PropertyDeclarations } from 'lit';

import { ticksConverter } from '../slider/slider-model.js';

import { type WarRangeSliderScale, type WarRangeSliderScaleFn } from './range-slider-model.js';

import { type WarRangeSliderNumberFormat, type WarRangeSliderDateFormat, type WarRangeSliderTextFormat } from './range-slider-types.js';
import { WarRangeSliderBaseDisplayProperties } from './range-slider-base-display-properties.js';

/** Step, magnet, tick, tooltip, number format and scale properties of the range slider. */
export abstract class WarRangeSliderBaseFormatProperties extends WarRangeSliderBaseDisplayProperties {
  static override properties: PropertyDeclarations = {
    fineStep: { type: Number, attribute: 'fine-step' },
    coarseStep: { type: Number, attribute: 'coarse-step' },
    touchAction: { attribute: 'touch-action' },
    marks: { type: Array },
    magnet: { type: Boolean },
    magnetRadius: { type: Number, attribute: 'magnet-radius' },
    inputs: { type: Boolean },
    wheel: { type: Boolean },
    wheelModifier: { attribute: 'wheel-modifier' },
    ticks: { converter: ticksConverter },
    tickFormat: { attribute: false },
    tooltip: {},
    tooltipFormat: { attribute: false },
    format: {},
    numberFormat: { attribute: false },
    dateFormat: { attribute: false },
    unit: {},
    unitSystem: { attribute: 'unit-system' },
    currency: {},
    displayAs: { attribute: 'display-as' },
    abbreviate: { type: Boolean },
    scale: {},
    scaleExponent: { type: Number, attribute: 'scale-exponent' },
    scaleFn: { attribute: false },
  };

  declare fineStep: number | null;
  declare coarseStep: number | null;
  declare touchAction: 'pan-y' | 'pan-x' | 'none' | '';
  declare marks: readonly number[] | null;
  declare magnet: boolean;
  declare magnetRadius: number | null;
  declare inputs: boolean;
  declare wheel: boolean;
  declare wheelModifier: 'none' | 'shift' | 'alt' | 'ctrl' | 'meta';
  declare ticks: number | boolean | null;
  declare tickFormat: WarRangeSliderTextFormat | null;
  declare tooltip: 'auto' | 'always' | 'never';
  declare tooltipFormat: WarRangeSliderTextFormat | null;
  declare format: string;
  declare numberFormat: WarRangeSliderNumberFormat;
  declare dateFormat: WarRangeSliderDateFormat;
  declare unit: string;
  declare unitSystem: 'auto' | 'metric' | 'imperial' | 'us' | 'uk';
  declare currency: string;
  declare displayAs: 'value' | 'percentage';
  declare abbreviate: boolean;
  declare scale: WarRangeSliderScale;
  declare scaleExponent: number;
  declare scaleFn: WarRangeSliderScaleFn | null;

  constructor() {
    super();
    this.fineStep = this.coarseStep = null;
    this.touchAction = '';
    this.marks = null;
    this.magnet = false;
    this.magnetRadius = null;
    this.inputs = this.wheel = false;
    this.wheelModifier = 'none';
    this.ticks = null;
    this.tickFormat = this.tooltipFormat = null;
    this.tooltip = 'auto';
    this.format = '';
    this.numberFormat = null;
    this.dateFormat = null;
    this.unit = '';
    this.unitSystem = 'auto';
    this.currency = '';
    this.displayAs = 'value';
    this.abbreviate = false;
    this.scale = 'linear';
    this.scaleExponent = 2;
    this.scaleFn = null;
  }
}
