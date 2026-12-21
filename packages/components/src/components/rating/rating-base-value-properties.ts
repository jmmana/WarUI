import { parseBooleanAttribute, parseDefaultOnAttribute } from './rating-normalize.js';
import type { PropertyDeclarations } from 'lit';
import { RatingBaseLookProperties } from './rating-base-look-properties.js';

/** Value, scale and name properties of the rating. */
export abstract class RatingBaseValueProperties extends RatingBaseLookProperties {
  static override properties: PropertyDeclarations = {
    value: { type: Number },

    defaultValue: { type: Number, attribute: 'default-value' },

    max: { type: Number },

    allowHalf: {
      attribute: 'allow-half',
      converter: parseBooleanAttribute,
    },

    allowClear: {
      attribute: 'allow-clear',
      converter: parseDefaultOnAttribute,
    },

    readonly: { type: Boolean, reflect: true },

    disabled: { type: Boolean, reflect: true },

    name: { reflect: true },

    label: {},

    size: { reflect: true },
  };



  declare value: number | null;

  declare defaultValue: number | null;

  declare max: number | null;

  declare allowHalf: boolean;

  declare allowClear: boolean;

  declare readonly: boolean;

  declare disabled: boolean;

  declare name: string;

  declare label: string | null;

  declare size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';

  constructor() {
    super();
    this.defaultValue = 0;
    this.max = 5;
    this.allowHalf = false;
    this.allowClear = true;
    this.readonly = false;
    this.disabled = false;
    this.name = '';
    this.label = '';
    this.size = 'md';
  }

}
