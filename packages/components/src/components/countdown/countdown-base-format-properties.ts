import type { PropertyDeclarations } from 'lit';
import { CountdownBaseThresholdProperties } from './countdown-base-threshold-properties.js';

/** Format, units, label and layout properties of the countdown. */
export abstract class CountdownBaseFormatProperties extends CountdownBaseThresholdProperties {
  static override properties: PropertyDeclarations = {
    targets: { attribute: false },

    format: { reflect: true },

    units: {},

    hideEmpty: { type: Boolean, attribute: 'hide-empty' },

    labels: { type: Boolean },

    labelStyle: { attribute: 'label-style' },

    separator: {},

    fraction: {},

    template: {},

    digitAnimation: { attribute: 'digit-animation', reflect: true },

    progress: { reflect: true },

    layout: { reflect: true },

    finishedText: { attribute: 'finished-text' },
  };

  declare targets: readonly (string | number | Date)[] | undefined;

  declare format: 'clock' | 'units' | 'text';

  declare units: string | undefined;

  declare hideEmpty: boolean;

  declare labels: boolean;

  declare labelStyle: 'short' | 'long' | 'narrow';

  declare separator: string;

  declare fraction: number | string;

  declare template: string | undefined;

  declare digitAnimation: 'none' | 'flip' | 'roll';

  declare progress: 'none' | 'ring' | 'bar';

  declare layout: 'inline' | 'cards';

  declare finishedText: string | undefined;

  constructor() {
    super();
    this.format = 'clock';
    this.hideEmpty = false;
    this.labels = false;
    this.labelStyle = 'short';
    this.separator = ':';
    this.fraction = 0;
    this.digitAnimation = 'none';
    this.progress = 'none';
    this.layout = 'inline';
  }

}
