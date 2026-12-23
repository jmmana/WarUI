import type { PropertyDeclarations } from 'lit';

import { WarInputGroupBaseBehaviorProperties } from './input-group-base-behavior-properties.js';

import {
  type WarInputGroupAddon,
  type WarInputGroupPart,
  type WarInputGroupValues,
} from './input-group-model.js';

import { type WarInputGroupStatus } from './input-group-types.js';

/** Declares the label, addon, layout and button properties of the input group. */
export abstract class WarInputGroupBaseLayoutProperties extends WarInputGroupBaseBehaviorProperties {
  static override properties: PropertyDeclarations = {
    label: {},
    labelPlacement: { attribute: 'label-placement', reflect: true },
    name: { reflect: true },
    inputs: { attribute: false },
    value: { attribute: false },
    values: { attribute: false },
    defaultValue: { attribute: 'default-value' },
    prefixText: { attribute: 'prefix' },
    suffixText: { attribute: 'suffix' },
    prefixIcon: { attribute: 'prefix-icon' },
    suffixIcon: { attribute: 'suffix-icon' },
    iconClickable: { type: Boolean, attribute: 'icon-clickable' },
    addons: { attribute: false },
    addonVariant: { attribute: 'addon-variant', reflect: true },
    addonWidth: { attribute: 'addon-width' },
    addonAlign: { attribute: 'addon-align' },
    focusRing: { attribute: 'focus-ring', reflect: true },
    clearable: { type: Boolean },
    revealable: { type: Boolean },
    counter: { type: Number },
    status: {},
    statusIcon: { type: Boolean, attribute: 'status-icon' },
    message: {},
    helperText: { attribute: 'helper-text' },
    errorText: { attribute: 'error-text' },
    noDividers: { type: Boolean, attribute: 'no-dividers', reflect: true },
    disabled: { type: Boolean, reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly' },
    required: { type: Boolean, reflect: true },
    disabledReason: { attribute: 'disabled-reason' },
    disabledParts: { attribute: false },
    actionLabel: { attribute: 'action-label' },
    loading: { type: Boolean },
    onSubmit: { attribute: false },
  };

  declare label: string;
  declare labelPlacement: 'outside' | 'inside' | 'floating';
  declare name: string;
  /** Controls inside the group; one text input by default. */
  declare inputs: readonly WarInputGroupPart[] | undefined;
  declare defaultValue: string;
  declare prefixText: string;
  declare suffixText: string;
  declare prefixIcon: string;
  declare suffixIcon: string;
  declare iconClickable: boolean;
  declare addons: readonly WarInputGroupAddon[] | undefined;
  declare addonVariant: 'filled' | 'plain' | 'accent';
  declare addonWidth: string;
  declare addonAlign: 'start' | 'center' | 'end';
  declare focusRing: 'group' | 'control' | 'none';
  declare clearable: boolean;
  declare revealable: boolean;
  /** Maximum length shown by the character counter; `0` hides it. */
  declare counter: number;
  declare status: WarInputGroupStatus;
  declare statusIcon: boolean;
  declare message: string;
  declare helperText: string;
  declare errorText: string;
  declare noDividers: boolean;
  declare disabled: boolean;
  declare readOnly: boolean;
  declare required: boolean;
  declare disabledReason: string;
  declare disabledParts: readonly string[] | undefined;
  /** Label of the main action button. */
  declare actionLabel: string;
  declare loading: boolean;
  declare onSubmit:
    ((values: WarInputGroupValues) => void | Promise<void>) | null;

  constructor() {
    super();
    Object.assign(this, {
      label: '',
      labelPlacement: 'outside',
      name: '',
      defaultValue: '',
      prefixText: '',
      suffixText: '',
      prefixIcon: '',
      suffixIcon: '',
      iconClickable: false,
      addonVariant: 'filled',
      addonWidth: '',
      addonAlign: 'center',
      focusRing: 'group',
      clearable: false,
      revealable: false,
      counter: 0,
      status: 'none',
      statusIcon: false,
      message: '',
      helperText: '',
      errorText: '',
      noDividers: false,
      disabled: false,
      readOnly: false,
      required: false,
      disabledReason: '',
      actionLabel: '',
      loading: false,
      onSubmit: null,
    } satisfies Partial<Record<string, unknown>>);
  }
}
