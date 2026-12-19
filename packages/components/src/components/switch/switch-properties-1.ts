import { optionalBoolean, optional } from './switch-constants.js';
import { detail } from './switch-toggle.js';
import { type PropertyDeclarations } from 'lit';
import { SwitchBaseBehavior4 } from './switch-base-behavior-4.js';

/** Reactive properties group 1 of the switch. */
export class SwitchProperties1 extends SwitchBaseBehavior4 {
  static override properties: PropertyDeclarations = {
    checked: { type: Boolean },
    defaultChecked: {
      attribute: 'default-checked',
      converter: optionalBoolean,
    },
    indeterminate: { type: Boolean, reflect: true },
    triState: { type: Boolean, attribute: 'tri-state', reflect: true },
    cycle: {},
    resolveMode: { attribute: 'resolve-mode' },
    value: {},
    onValue: { attribute: 'on-value', converter: optional },
    offValue: { attribute: 'off-value', converter: optional },
    unsetValue: { attribute: 'unset-value', converter: optional },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    reason: {},
    showReason: { type: Boolean, attribute: 'show-reason' },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    error: {},
    validateOn: { attribute: 'validate-on' },
    controlled: { type: Boolean, reflect: true },
    group: { reflect: true },
    groupLabel: { attribute: 'group-label' },
    confirmChange: { attribute: 'confirm-change' },
    confirmMessage: { attribute: 'confirm-message' },
    confirmHandler: { attribute: false },
    density: { reflect: true },
    onLabel: { attribute: 'on-label' },
    offLabel: { attribute: 'off-label' },
    onIcon: { attribute: 'on-icon' },
    offIcon: { attribute: 'off-icon' },
    labelPosition: { attribute: 'label-position', reflect: true },
    description: {},
  };

  declare checked: boolean;

  declare defaultChecked: boolean | undefined;

  declare indeterminate: boolean;

  declare triState: boolean;

  declare cycle: string;

  declare resolveMode: 'on' | 'off' | 'previous';

  declare value: string;

  declare onValue: unknown;

  declare offValue: unknown;

  declare unsetValue: unknown;

  declare name: string;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare reason: string;

  declare showReason: boolean;

  declare required: boolean;

  declare invalid: boolean;

  declare error: string;

  declare validateOn: 'change' | 'blur' | 'submit' | 'manual';

  declare controlled: boolean;

  declare group: string;

  declare groupLabel: string;

  declare confirmChange: 'none' | 'any' | 'on' | 'off';

  declare confirmMessage: string;

  declare confirmHandler:
    | ((detail: {
        checked: boolean;
        indeterminate: boolean;
        state: 'on' | 'off' | 'mixed';
      }) => boolean | Promise<boolean>)
    | undefined;

  /** Comma list of toggle keys: `space`, `enter`, `arrows`. */
  declare density: 'compact' | 'comfortable' | 'spacious';

  declare onLabel: string;

  declare offLabel: string;

  declare onIcon: string;

  declare offIcon: string;

  declare labelPosition: 'start' | 'end' | 'top' | 'bottom';

  declare description: string;

  constructor() {
    super();
    this.checked = false;
    this.indeterminate = false;
    this.triState = false;
    this.cycle = '';
    this.resolveMode = 'on';
    this.value = '';
    this.name = '';
    this.disabled = false;
    this.readOnly = false;
    this.reason = '';
    this.showReason = false;
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.validateOn = 'change';
    this.controlled = false;
    this.group = '';
    this.groupLabel = '';
    this.confirmChange = 'none';
    this.confirmMessage = '';
    this.density = 'comfortable';
    this.onLabel = '';
    this.offLabel = '';
    this.onIcon = '';
    this.offIcon = '';
    this.labelPosition = 'end';
    this.description = '';
  }
}
