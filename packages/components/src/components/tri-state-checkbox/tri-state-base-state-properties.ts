import { getTriStateHost } from './tri-state-host.js';
import { isState } from './tri-state-values.js';
import type { PropertyDeclarations } from 'lit';
import { TriStateBaseFormProperties } from './tri-state-base-form-properties.js';

/** Default cycle order, declared here so the manifest default stays the literal array. */
export const defaultOrder = ['unchecked', 'indeterminate', 'checked'] as const;

/** State, value and name properties of the tri-state checkbox. */
export abstract class TriStateBaseStateProperties extends TriStateBaseFormProperties {
  static override properties: PropertyDeclarations = {
    state: { type: String, noAccessor: true, reflect: true },

    defaultState: { type: String, attribute: 'default-state' },

    cycleOrder: { type: Array, attribute: 'cycle-order' },

    indeterminate: { type: Boolean, noAccessor: true, reflect: true },

    skipIndeterminateOnClick: {
      type: Boolean,
      attribute: 'skip-indeterminate-on-click',
    },

    indeterminateTargetState: {
      type: String,
      attribute: 'indeterminate-target-state',
    },

    checkedValue: { type: String, attribute: 'checked-value' },

    indeterminateValue: { type: String, attribute: 'indeterminate-value' },

    uncheckedValue: { type: String, attribute: 'unchecked-value' },

    name: { type: String, reflect: true },

    label: { type: String },

    disabled: { type: Boolean, reflect: true },
  };



  declare defaultState: 'unchecked' | 'indeterminate' | 'checked';

  declare cycleOrder: readonly ('unchecked' | 'indeterminate' | 'checked')[];

  declare skipIndeterminateOnClick: boolean;

  declare indeterminateTargetState: 'checked' | 'unchecked';

  declare checkedValue: string;

  declare indeterminateValue: string;

  declare uncheckedValue: string;

  declare name: string;

  declare label: string;

  declare disabled: boolean;

  /** Controlled value. Set undefined to keep the current state in uncontrolled mode. @exception default-path */
  get state(): 'unchecked' | 'indeterminate' | 'checked' | undefined {
    const host = getTriStateHost(this);
    return host.controlled;
  }


  /** Stays in the core because the public API reads state synchronously. @exception sync-public-contract */
  set state(next: 'unchecked' | 'indeterminate' | 'checked' | undefined) {
    const host = getTriStateHost(this);
    const previous = this.getState();
    const previousControl = host.controlled;
    if (next != null && !isState(next)) return;
    host.active = previous;
    host.controlled = next ?? undefined;
    this.requestUpdate('state', previousControl);
    host.emitProgrammaticChange(previous);
  }


  /** Tells whether the state is indeterminate. @exception default-path */
  get indeterminate(): boolean {
    return this.isIndeterminate();
  }

  /** Stays in the core because the public API reads indeterminate synchronously. @exception sync-public-contract */
  set indeterminate(next: boolean) {
    if (next) this.setState('indeterminate');
    else if (this.isIndeterminate()) this.setState('unchecked');
  }

  constructor() {
    super();
    this.defaultState = 'unchecked';
    this.cycleOrder = defaultOrder;
    this.skipIndeterminateOnClick = false;
    this.indeterminateTargetState = 'checked';
    this.checkedValue = 'checked';
    this.indeterminateValue = 'indeterminate';
    this.uncheckedValue = 'unchecked';
    this.name = '';
    this.label = '';
    this.disabled = false;
  }

}
