import type { PropertyDeclarations } from 'lit';
import { CheckboxBaseRender } from './checkbox-base-render.js';

/** Group limits, form state and persistence properties of the checkbox. */
export abstract class CheckboxBaseGroupProperties extends CheckboxBaseRender {
  static override properties: PropertyDeclarations = {
    maxSelected: { type: Number, attribute: 'max-selected' },

    groupDisabled: {
      type: Boolean,
      attribute: 'group-disabled',
      reflect: true,
    },

    groupDisabledOverride: {
      type: String,
      attribute: 'group-disabled-override',
      reflect: true,
    },

    groupVisible: {
      type: Boolean,
      attribute: 'group-visible',
      reflect: true,
    },

    mirrorId: { type: String, attribute: 'mirror-id' },

    optimistic: { type: Boolean, reflect: true },

    disabled: { type: Boolean, reflect: true },

    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },

    persist: { type: Boolean, reflect: true },

    storageKey: { type: String, attribute: 'storage-key' },

    triState: { type: Boolean, attribute: 'tri-state' },

    cycleOrder: { type: String, attribute: 'cycle-order' },
  };

  declare maxSelected: number;

  declare groupDisabled: boolean;

  declare groupDisabledOverride: 'inherit' | 'enabled' | 'disabled';

  declare groupVisible: boolean;

  declare mirrorId: string;

  declare optimistic: boolean;

  declare disabled: boolean;

  declare readOnly: boolean;

  declare persist: boolean;

  declare storageKey: string;

  declare triState: boolean;

  declare cycleOrder: string;

  constructor() {
    super();
    this.maxSelected = 0;
    this.groupDisabled = false;
    this.groupDisabledOverride = 'inherit';
    this.groupVisible = true;
    this.mirrorId = '';
    this.optimistic = false;
    this.disabled = false;
    this.readOnly = false;
    this.persist = false;
    this.storageKey = '';
    this.triState = false;
    this.cycleOrder = 'unchecked indeterminate checked';
  }

}
