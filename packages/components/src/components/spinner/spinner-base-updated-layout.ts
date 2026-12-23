import { type PropertyValues } from 'lit';
import { SpinnerBaseTimersEscalation } from './spinner-base-timers-escalation.js';
import { getSpinnerHost } from './spinner-host.js';
import { updated } from './spinner-updated-layout.js';

export class SpinnerBaseUpdatedLayout extends SpinnerBaseTimersEscalation {
  protected override updated(changed: PropertyValues): void { updated(getSpinnerHost(this), changed); }
}
