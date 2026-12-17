import type { PropertyDeclarations } from 'lit';

import { type WarRangeSliderPreset, type WarRangeSliderValidator } from './range-slider-types.js';
import { WarRangeSliderBaseLocaleProperties } from './range-slider-base-locale-properties.js';

/** Disabled, icon, popover, form name and validation properties of the range slider. */
export abstract class WarRangeSliderBaseStateProperties extends WarRangeSliderBaseLocaleProperties {
  static override properties: PropertyDeclarations = {
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    loading: { type: Boolean, reflect: true },
    startIcon: { attribute: 'start-icon' },
    endIcon: { attribute: 'end-icon' },
    callout: { type: Boolean },
    filterPopover: { type: Boolean, attribute: 'filter-popover' },
    popoverOpen: { type: Boolean, attribute: 'popover-open', reflect: true },
    apply: { type: Boolean },
    print: { type: Boolean },
    name: {},
    nameMin: { attribute: 'name-min' },
    nameMax: { attribute: 'name-max' },
    required: { type: Boolean },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validators: { attribute: false },
    syncWith: { attribute: 'sync-with' },
    presets: { type: Array },
    debounce: { type: Number },
    commitOn: { attribute: 'commit-on' },
    chip: { type: Boolean },
    chipTemplate: { attribute: false },
    warn: { type: Array },
  };

  declare disabled: boolean;
  declare readOnly: boolean;
  declare loading: boolean;
  declare startIcon: string;
  declare endIcon: string;
  declare callout: boolean;
  declare filterPopover: boolean;
  declare popoverOpen: boolean;
  declare apply: boolean;
  declare print: boolean;
  declare name: string;
  declare nameMin: string;
  declare nameMax: string;
  declare required: boolean;
  declare invalid: boolean;
  declare error: string;
  declare validators: readonly WarRangeSliderValidator[] | null;
  declare syncWith: string;
  declare presets: readonly WarRangeSliderPreset[] | null;
  declare debounce: number;
  declare commitOn: 'release' | 'change';
  declare chip: boolean;
  declare chipTemplate: ((text: string) => string) | null;
  declare warn: readonly number[] | null;

  constructor() {
    super();
    this.disabled = this.readOnly = this.loading = false;
    this.startIcon = this.endIcon = '';
    this.callout = false;
    this.filterPopover = false;
    this.popoverOpen = this.apply = this.print = false;
    this.name = this.nameMin = this.nameMax = '';
    this.required = this.invalid = false;
    this.error = '';
    this.validators = null;
    this.syncWith = '';
    this.presets = null;
    this.debounce = 0;
    this.commitOn = 'release';
    this.chip = false;
    this.chipTemplate = null;
    this.warn = null;
  }
}
