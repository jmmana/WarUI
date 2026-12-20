import { SpinnerBaseTasksRetry } from './spinner-base-tasks-retry.js';
import { getSpinnerHost } from './spinner-host.js';
import { cancelVisible } from './spinner-timers-escalation.js';

export class SpinnerBaseTimersEscalation extends SpinnerBaseTasksRetry {

  private get cancelVisible(): boolean { return cancelVisible(getSpinnerHost(this)); }
}
