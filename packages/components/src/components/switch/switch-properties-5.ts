import { type SwitchModel } from './switch-state.js';
import { type WarSwitchCause } from './switch-types.js';
import { type PropertyDeclarations } from 'lit';
import { SwitchProperties4 } from './switch-properties-4.js';

/** Reactive properties group 5 of the switch. */
export class SwitchProperties5 extends SwitchProperties4 {
  static override properties: PropertyDeclarations = {
    formDisabled: { state: true },
    shown: { state: true },
    pending: { state: true },
    announcement: { state: true },
  };

  declare protected formDisabled: boolean;

  declare protected shown: boolean;

  declare protected pending:
    (SwitchModel & { cause: WarSwitchCause }) | undefined;

  declare protected announcement: string;

  constructor() {
    super();
    this.formDisabled = false;
    this.shown = false;
    this.pending = undefined;
    this.announcement = '';
  }
}
