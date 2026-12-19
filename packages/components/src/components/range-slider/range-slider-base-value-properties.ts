import type { PropertyDeclarations } from 'lit';
import { LIST_CONVERTER } from './range-slider-shared.js';

import { defaultTrueConverter } from '../slider/slider-model.js';

import { type WarRangeSliderCrossing, type WarRangeSliderGapMode, type WarRangeSliderMode, type WarRangeSliderType, type WarRangeSliderValue } from './range-slider-model.js';

import { type WarRangeSliderSegment } from './range-slider-types.js';
import { WarRangeSliderBaseFormatProperties } from './range-slider-base-format-properties.js';

/** Value, range limits, thumbs and keymap properties of the range slider. */
export abstract class WarRangeSliderBaseValueProperties extends WarRangeSliderBaseFormatProperties {
  static override properties: PropertyDeclarations = {
    value: { converter: LIST_CONVERTER },
    defaultValue: { attribute: 'default-value', converter: LIST_CONVERTER },
    min: {},
    max: {},
    step: { type: Number },
    precision: { type: Number },
    type: { reflect: true },
    mode: { reflect: true },
    minGap: { type: Number, attribute: 'min-gap' },
    gapMode: { attribute: 'gap-mode' },
    maxSpan: { type: Number, attribute: 'max-span' },
    pullAlong: { type: Boolean, attribute: 'pull-along' },
    crossing: {},
    openStart: { type: Boolean, attribute: 'open-start' },
    openEnd: { type: Boolean, attribute: 'open-end' },
    allowAdd: { type: Boolean, attribute: 'allow-add' },
    allowRemove: { type: Boolean, attribute: 'allow-remove' },
    maxThumbs: { type: Number, attribute: 'max-thumbs' },
    segments: { type: Array },
    dragRange: { type: Boolean, attribute: 'drag-range', reflect: true },
    trackClick: {
      attribute: 'track-click',
      converter: defaultTrueConverter,
    },
    keymap: { type: Object },
    stops: { type: Array },
    labelField: { attribute: 'label-field' },
  };

  declare value: readonly (number | string | Date | null)[] | null;
  declare defaultValue: WarRangeSliderValue | null;
  declare min: number | string | null;
  declare max: number | string | null;
  declare step: number | null;
  declare precision: number | null;
  declare type: WarRangeSliderType;
  declare mode: WarRangeSliderMode;
  declare minGap: number;
  declare gapMode: WarRangeSliderGapMode;
  declare maxSpan: number | null;
  declare pullAlong: boolean;
  declare crossing: WarRangeSliderCrossing;
  declare openStart: boolean;
  declare openEnd: boolean;
  declare allowAdd: boolean;
  declare allowRemove: boolean;
  declare maxThumbs: number;
  declare segments: readonly WarRangeSliderSegment[] | null;
  declare dragRange: boolean;
  declare trackClick: boolean;
  declare keymap: Record<string, string> | null;
  declare stops: readonly (string | number | Record<string, unknown>)[] | null;
  declare labelField: string;

  constructor() {
    super();
    this.value = null;
    this.defaultValue = null;
    this.min = null;
    this.max = null;
    this.step = null;
    this.precision = null;
    this.type = 'number';
    this.mode = 'range';
    this.minGap = 0;
    this.gapMode = 'block';
    this.maxSpan = null;
    this.pullAlong = false;
    this.crossing = 'stop';
    this.openStart = this.openEnd = this.allowAdd = this.allowRemove = false;
    this.maxThumbs = 5;
    this.segments = null;
    this.dragRange = false;
    this.trackClick = true;
    this.keymap = null;
    this.stops = null;
    this.labelField = 'label';
  }
}
