import { type PropertyValues } from 'lit';
import { SpinnerBaseTasksRetry } from './spinner-base-tasks-retry.js';
import type { WarSpinnerEscalationStep } from './spinner-control.js';
import { getSpinnerHost } from './spinner-host.js';
import { cancelVisible,clearTimer,clearTimers,escalationMessage,resetEscalation,resolvedSteps,setTimer,syncCancel,syncGate,syncSchedule,syncSlowHint } from './spinner-timers-escalation.js';

export class SpinnerBaseTimersEscalation extends SpinnerBaseTasksRetry {
  private setTimer(name: string, delay: number, run: () => void): void { setTimer(getSpinnerHost(this), name, delay, run); }

  private clearTimer(name: string): void { clearTimer(getSpinnerHost(this), name); }

  private clearTimers(): void { clearTimers(getSpinnerHost(this)); }

  private resetEscalation(): void { resetEscalation(getSpinnerHost(this)); }

  private get resolvedSteps(): WarSpinnerEscalationStep[] { return resolvedSteps(getSpinnerHost(this)); }

  private get escalationMessage(): string { return escalationMessage(getSpinnerHost(this)); }

  /** Schedules the timeout and the escalation steps from the moment the spinner showed. */
  private syncSchedule(): void { syncSchedule(getSpinnerHost(this)); }

  /** Feeds the requested state through `delay` and `minDuration`. */
  private syncGate(): void { syncGate(getSpinnerHost(this)); }

  private get cancelVisible(): boolean { return cancelVisible(getSpinnerHost(this)); }

  private syncCancel(changed: PropertyValues): void { syncCancel(getSpinnerHost(this), changed); }

  /** Reveals the slow-operation hint once `spinning` has lasted `show-elapsed-after-ms`. */
  private syncSlowHint(changed?: PropertyValues): void { syncSlowHint(getSpinnerHost(this), changed); }
}
