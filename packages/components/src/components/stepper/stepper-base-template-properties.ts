import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { type WarStepperTemplate } from './stepper-model.js';

import { WarStepperBaseStorageProperties } from './stepper-base-storage-properties.js';

/** Focus, swipe, header, pattern, template and summary properties of the stepper. */
export abstract class WarStepperBaseTemplateProperties extends WarStepperBaseStorageProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    focusTarget: { attribute: 'focus-target' },
    swipe: { type: Boolean },
    headerClickable: { type: Boolean, attribute: 'header-clickable' },
    activation: {},
    pattern: {},
    maxVisible: { type: Number, attribute: 'max-visible' },
    mobileBelow: { type: Number, attribute: 'mobile-below' },
    verticalBelow: { type: Number, attribute: 'vertical-below' },
    virtualize: { type: Boolean },
    indicatorTemplate: { attribute: false },
    labelTemplate: { attribute: false },
    headerTemplate: { attribute: false },
    connectorTemplate: { attribute: false },
    stateTemplates: { attribute: false },
    panelTemplate: { attribute: false },
    actionsTemplate: { attribute: false },
    stateClasses: { type: Object },
    summary: { type: Boolean },
  };

  declare focusTarget: 'none' | 'panel' | 'field' | 'header';
  declare swipe: boolean;
  declare headerClickable: boolean;
  declare activation: 'manual' | 'auto';
  declare pattern: 'list' | 'tabs';
  declare maxVisible: number;
  declare mobileBelow: number;
  declare verticalBelow: number;
  declare virtualize: boolean;
  declare indicatorTemplate: WarStepperTemplate | null;
  declare labelTemplate: WarStepperTemplate | null;
  declare headerTemplate: WarStepperTemplate | null;
  declare connectorTemplate: WarStepperTemplate | null;
  declare stateTemplates: Record<string, WarStepperTemplate> | null;
  declare panelTemplate: WarStepperTemplate | null;
  declare actionsTemplate: WarStepperTemplate | null;
  declare stateClasses: Record<string, string> | null;
  declare summary: boolean;

  constructor() {
    super();
    this.focusTarget = 'none';
    this.swipe = false;
    this.headerClickable = true;
    this.activation = 'manual';
    this.pattern = 'list';
    this.maxVisible = 0;
    this.mobileBelow = 0;
    this.verticalBelow = 0;
    this.virtualize = false;
    this.indicatorTemplate = null;
    this.labelTemplate = null;
    this.headerTemplate = null;
    this.connectorTemplate = null;
    this.stateTemplates = null;
    this.panelTemplate = null;
    this.actionsTemplate = null;
    this.stateClasses = null;
    this.summary = false;
  }
}
