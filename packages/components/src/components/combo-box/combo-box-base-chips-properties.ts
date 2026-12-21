import type { PropertyDeclarations } from 'lit';

import { type WarComboBoxMessages } from './combo-messages.js';

import { field, text } from './combo-box-values.js';
import { ComboBoxValidationProperties } from './combo-box-base-validation-properties.js';

/** Chip, selection and form-text properties of the combo box. */
export abstract class ComboBoxChipsProperties extends ComboBoxValidationProperties {
  static override properties: PropertyDeclarations = {
    maxChips: { type: Number, attribute: 'max-chips' },
    collapseOnBlur: { type: Boolean, attribute: 'collapse-on-blur' },
    summaryText: { attribute: 'summary-text' },
    chipTemplate: { attribute: false },
    chipColor: { attribute: false },
    reorderable: { type: Boolean },
    backspace: {},
    checkboxes: { type: Boolean },
    selectAll: { type: Boolean, attribute: 'select-all' },
    closeOnSelect: { attribute: 'close-on-select' },
    commitOnTab: { type: Boolean, attribute: 'commit-on-tab' },
    noWrap: { type: Boolean, attribute: 'no-wrap' },
    selectOnly: { type: Boolean, attribute: 'select-only' },
    inlineComplete: { type: Boolean, attribute: 'inline-complete' },
    showLabel: { type: Boolean, attribute: 'show-label' },
    helperText: { attribute: 'helper-text' },
    errorMessage: { attribute: 'error-message' },
    validateOn: { attribute: 'validate-on' },
    validator: { attribute: false },
    messages: { attribute: false },
    serializeMode: { attribute: 'serialize-mode' },
    strict: { type: Boolean },
    loading: { type: Boolean, reflect: true },
    popupOpen: { attribute: false },
    placement: {},
    align: {},
    offset: { type: Number },
  };

  declare maxChips: number;
  declare collapseOnBlur: boolean;
  declare summaryText: string;
  declare chipTemplate:
      ((value: unknown, label: string) => unknown) | undefined;
  /** `primary`, `success`, `warning` or `danger`. */
    declare chipColor: ((value: unknown) => string | undefined) | undefined;
  declare reorderable: boolean;
  declare backspace: 'remove' | 'highlight' | 'none';
  declare checkboxes: boolean;
  declare selectAll: boolean;
  declare closeOnSelect: string | undefined;
  declare commitOnTab: boolean;
  declare noWrap: boolean;
  declare selectOnly: boolean;
  declare inlineComplete: boolean;
  declare showLabel: boolean;
  declare helperText: string;
  declare errorMessage: string;
  declare validateOn: 'change' | 'blur' | 'submit';
  declare validator:
      ((value: unknown) => string | null | Promise<string | null>) | undefined;
  declare messages: Partial<WarComboBoxMessages> | undefined;
  declare serializeMode: 'multiple' | 'delimited' | 'json';
  declare strict: boolean;
  declare loading: boolean;
  /** Controlled open state; `undefined` leaves the field in charge. */
    declare popupOpen: boolean | undefined;
  declare placement: 'bottom' | 'top';
  declare align: 'start' | 'end';
  declare offset: number;

  constructor() {
    super();
    this.maxChips = 0;
    this.collapseOnBlur = false;
    this.summaryText = '';
    this.chipTemplate = undefined;
    this.chipColor = undefined;
    this.reorderable = false;
    this.backspace = 'remove';
    this.checkboxes = false;
    this.selectAll = false;
    this.closeOnSelect = undefined;
    this.commitOnTab = false;
    this.noWrap = false;
    this.selectOnly = false;
    this.inlineComplete = false;
    this.showLabel = false;
    this.helperText = '';
    this.errorMessage = '';
    this.validateOn = 'blur';
    this.validator = undefined;
    this.messages = undefined;
    this.serializeMode = 'multiple';
    this.strict = false;
    this.loading = false;
    this.popupOpen = undefined;
    this.placement = 'bottom';
    this.align = 'start';
    this.offset = 4;
  }
}
