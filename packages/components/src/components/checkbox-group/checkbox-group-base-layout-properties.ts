import type { PropertyDeclarations } from 'lit';
import type { WarCheckboxGroupValidator } from './checkbox-group-types.js';
import { CheckboxGroupBaseBehaviorProperties } from './checkbox-group-base-behavior-properties.js';

/** Layout, limits, validation and appearance properties of the checkbox group. */
export abstract class CheckboxGroupBaseLayoutProperties extends CheckboxGroupBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    validators: { attribute: false },

    persistKey: { type: String, attribute: 'persist-key' },

    actions: { type: Boolean, reflect: true },

    linkedTo: { type: String, attribute: 'linked-to' },

    counts: { type: Boolean, reflect: true },

    reorderable: { type: Boolean, reflect: true },

    roving: { type: Boolean, reflect: true },

    announce: { type: Boolean, reflect: true },

    announceLevel: { type: String, attribute: 'announce-level' },

    textAlternative: {
      type: String,
      attribute: 'text-alternative',
      reflect: true,
    },

    keyboardAlternatives: {
      type: Boolean,
      attribute: 'keyboard-alternatives',
      reflect: true,
    },

    tooltip: { type: String },

    showOnFocus: { type: Boolean, attribute: 'show-on-focus', reflect: true },

    motion: { type: String, reflect: true },

    touchTargets: { type: Boolean, attribute: 'touch-targets', reflect: true },

    changeSummary: {
      type: Boolean,
      attribute: 'change-summary',
      reflect: true,
    },

    controlled: { type: Boolean, reflect: true },

    required: { type: Boolean, reflect: true },

    min: { type: Number, attribute: 'min' },

    max: { type: Number, attribute: 'max' },

    showSelectAll: {
      type: Boolean,
      attribute: 'show-select-all',
      reflect: true,
    },

    rangeSelect: { type: Boolean, attribute: 'range-select', reflect: true },

    keepHidden: { type: Boolean, attribute: 'keep-hidden', reflect: true },

    showSummary: { type: Boolean, attribute: 'show-summary', reflect: true },
  };


  declare validators: readonly WarCheckboxGroupValidator[];

  declare persistKey: string;

  declare actions: boolean;

  declare linkedTo: string;

  declare counts: boolean;

  declare reorderable: boolean;

  declare roving: boolean;

  declare announce: boolean;

  declare announceLevel: 'polite' | 'assertive' | 'off';

  declare textAlternative: 'off' | 'visible' | 'sr-only';

  declare keyboardAlternatives: boolean;

  declare tooltip: string;

  declare showOnFocus: boolean;

  declare motion: 'auto' | 'reduce' | 'full';

  declare touchTargets: boolean;

  declare changeSummary: boolean;

  declare controlled: boolean;

  declare required: boolean;

  declare min: number;

  declare max: number;

  declare showSelectAll: boolean;

  declare rangeSelect: boolean;

  declare keepHidden: boolean;

  declare showSummary: boolean;

  constructor() {
    super();
    this.validators = [];
    this.persistKey = '';
    this.actions = false;
    this.linkedTo = '';
    this.counts = false;
    this.reorderable = false;
    this.roving = false;
    this.announce = false;
    this.announceLevel = 'polite';
    this.textAlternative = 'off';
    this.keyboardAlternatives = false;
    this.tooltip = '';
    this.showOnFocus = true;
    this.motion = 'auto';
    this.touchTargets = false;
    this.changeSummary = false;
    this.controlled = false;
    this.required = false;
    this.min = 0;
    this.max = Number.POSITIVE_INFINITY;
    this.showSelectAll = false;
    this.rangeSelect = false;
    this.keepHidden = true;
    this.showSummary = false;
  }

}
