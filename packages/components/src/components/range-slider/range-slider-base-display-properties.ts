import type { PropertyDeclarations } from 'lit';

import { type WarRangeSliderThumbTemplate, type WarRangeSliderMarker, type WarRangeSliderZone } from './range-slider-types.js';
import { WarRangeSliderBaseStateProperties } from './range-slider-base-state-properties.js';

/** Fill, markers, histogram, axis, orientation and size properties of the range slider. */
export abstract class WarRangeSliderBaseDisplayProperties extends WarRangeSliderBaseStateProperties {
  static override properties: PropertyDeclarations = {
    fill: {},
    markers: { type: Array },
    histogram: { type: Array },
    data: { attribute: false },
    bins: { type: Number },
    maxPoints: { type: Number, attribute: 'max-points' },
    endLabels: { type: Boolean, attribute: 'end-labels' },
    summary: {},
    count: { attribute: false },
    axis: {},
    blockedZones: { type: Array, attribute: 'blocked-zones' },
    orientation: { reflect: true },
    reverse: { type: Boolean },
    size: { reflect: true },
    density: { reflect: true },
    thumbShape: { attribute: 'thumb-shape' },
    thumbTemplate: { attribute: false },
    variant: { reflect: true },
    labelPosition: { attribute: 'label-position' },
    resizeMode: { attribute: 'resize-mode' },
    minSize: { type: Number, attribute: 'min-size' },
  };

  declare fill: 'range' | 'outside' | 'none';
  declare markers: readonly WarRangeSliderMarker[] | null;
  declare histogram: readonly number[] | null;
  declare data: readonly number[] | null;
  declare bins: number;
  declare maxPoints: number;
  declare endLabels: boolean;
  declare summary: string;
  declare count: ((from: number, to: number) => number) | null;
  declare axis: 'none' | 'date' | 'time' | 'datetime';
  declare blockedZones: readonly WarRangeSliderZone[] | null;
  declare orientation: 'horizontal' | 'vertical';
  declare reverse: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare density: 'compact' | 'comfortable' | 'spacious';
  declare thumbShape: 'circle' | 'square' | 'bar' | 'pill';
  declare thumbTemplate: WarRangeSliderThumbTemplate | null;
  declare variant: 'filled' | 'outlined' | 'minimal';
  declare labelPosition: 'top' | 'bottom' | 'start' | 'inline';
  declare resizeMode: 'auto' | 'none';
  declare minSize: number;

  constructor() {
    super();
    this.fill = 'range';
    this.markers = this.histogram = this.data = null;
    this.bins = 20;
    this.maxPoints = 100_000;
    this.endLabels = false;
    this.summary = '';
    this.count = null;
    this.axis = 'none';
    this.blockedZones = null;
    this.orientation = 'horizontal';
    this.reverse = false;
    this.size = 'md';
    this.density = 'comfortable';
    this.thumbShape = 'circle';
    this.thumbTemplate = null;
    this.variant = 'filled';
    this.labelPosition = 'top';
    this.resizeMode = 'auto';
    this.minSize = 240;
  }
}
