import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { marker, type WarStepperGuard, type WarStepperValidator } from './stepper-model.js';

import { type WarStepperVariant, type WarStepperStatusDef } from './stepper-types.js';

import { WarStepperBaseTemplateProperties } from './stepper-base-template-properties.js';

/** Inline content, label, marker, status, action, validation and transition properties of the stepper. */
export abstract class WarStepperBaseValidationProperties extends WarStepperBaseTemplateProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    inlineContent: { type: Boolean, attribute: 'inline-content' },
    labelPlacement: { attribute: 'label-placement' },
    variant: {},
    connector: {},
    numbering: {},
    markerFormat: { attribute: false },
    statusIcons: { type: Object },
    statuses: { type: Object },
    actions: { type: Boolean },
    actionLabels: { type: Object },
    validators: { type: Object },
    validationMode: { attribute: 'validation-mode' },
    validateOn: { attribute: 'validate-on' },
    nativeValidation: { type: Boolean, attribute: 'native-validation' },
    beforeFinish: { attribute: false },
    guardPolicy: { attribute: 'guard-policy' },
    transition: {},
    panelMode: { attribute: 'panel-mode' },
  };

  declare inlineContent: boolean;
  declare labelPlacement: 'end' | 'bottom' | 'top';
  declare variant: WarStepperVariant;
  declare connector: 'solid' | 'dashed' | 'none';
  declare numbering: 'decimal' | 'alpha' | 'roman' | 'cjk' | 'none';
  declare markerFormat: ((value: number) => string) | null;
  declare statusIcons: Record<string, string> | null;
  declare statuses: Record<string, WarStepperStatusDef> | null;
  declare actions: boolean;
  declare actionLabels: Record<string, string> | null;
  declare validators: Record<string, WarStepperValidator> | null;
  declare validationMode: 'block' | 'warn' | 'none';
  declare validateOn: 'leave' | 'change' | 'submit';
  declare nativeValidation: boolean;
  declare beforeFinish: WarStepperGuard | null;
  declare guardPolicy: 'each' | 'current';
  declare transition: 'none' | 'fade' | 'slide' | 'collapse';
  declare panelMode: 'keep' | 'lazy' | 'unmount';

  constructor() {
    super();
    this.inlineContent = false;
    this.labelPlacement = 'end';
    this.variant = 'default';
    this.connector = 'solid';
    this.numbering = 'decimal';
    this.markerFormat = null;
    this.statusIcons = null;
    this.statuses = null;
    this.actions = false;
    this.actionLabels = null;
    this.validators = null;
    this.validationMode = 'block';
    this.validateOn = 'leave';
    this.nativeValidation = false;
    this.beforeFinish = null;
    this.guardPolicy = 'current';
    this.transition = 'none';
    this.panelMode = 'keep';
  }
}
