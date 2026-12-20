import { type PropertyValues } from 'lit';
import { SpinnerBaseTimersEscalation } from './spinner-base-timers-escalation.js';
import { getSpinnerHost } from './spinner-host.js';
import { applyLayout,applySemantics,resolveLabelledBy,setHostVar,updated } from './spinner-updated-layout.js';

export class SpinnerBaseUpdatedLayout extends SpinnerBaseTimersEscalation {
  protected override updated(changed: PropertyValues): void { updated(getSpinnerHost(this), changed); }

  /** Sets a custom property on the host and remembers it; `undefined` removes only what this element set. */
  private setHostVar(name: string, value: string | undefined): void { setHostVar(getSpinnerHost(this), name, value); }

  /** Resolves `size` (preset or length), the label gap and the inline alignment onto the host. */
  private applyLayout(): void { applyLayout(getSpinnerHost(this)); }

  private applySemantics(): void { applySemantics(getSpinnerHost(this)); }

  private resolveLabelledBy(): string { return resolveLabelledBy(getSpinnerHost(this)); }
}
