import { SpinnerBaseState } from './spinner-base-state.js';
import type { WarSpinnerTask,WarSpinnerTaskSummary } from './spinner-control.js';
import { getSpinnerHost } from './spinner-host.js';
import { createTask, clearPersistedState, handleCompleteTask, eta, handleFailTask, resolvedOutcome, handleRetry, handleRetryAvailable, retryCount, taskSummary, tasks } from './spinner-tasks-retry.js';
import type { WarSpinnerOutcome } from './spinner-types.js';

export class SpinnerBaseTasksRetry extends SpinnerBaseState {
  private get resolvedOutcome(): WarSpinnerOutcome | undefined { return resolvedOutcome(getSpinnerHost(this)); }

  /** Retries used since the last success. */
  get retryCount(): number { return retryCount(getSpinnerHost(this)); }

  /** True while the error outcome offers a retry. */
  get retryAvailable(): boolean { return handleRetryAvailable(getSpinnerHost(this)); }

  /** Requests another run: raises the cancelable `war-retry` event, then restarts the spinner. Returns false when not allowed or cancelled. */
  retry(): boolean { return handleRetry(getSpinnerHost(this)); }

  /** Snapshot of the tracked tasks. */
  get tasks(): readonly WarSpinnerTask[] { return tasks(getSpinnerHost(this)); }

  /** Combined progress, counts and the names of failed and slow tasks. */
  get taskSummary(): WarSpinnerTaskSummary { return taskSummary(getSpinnerHost(this)); }

  /** Starts tracking a task and shows the spinner; returns false for an empty or duplicate name. */
  addTask(name: string): boolean { return createTask(getSpinnerHost(this), name); }

  /** Marks a running task as done; returns false for an unknown or finished task. */
  completeTask(name: string, result?: unknown): boolean { return handleCompleteTask(getSpinnerHost(this), name, result); }

  /** Marks a running task as failed; its name is listed in the summary. */
  failTask(name: string, reason?: unknown): boolean { return handleFailTask(getSpinnerHost(this), name, reason); }

  /** Estimated milliseconds left for the determinate progress, never negative; undefined when unknown. */
  get eta(): number | undefined { return eta(getSpinnerHost(this)); }

  /** Removes the state stored under `persistKey`. */
  clearPersistedState(): void { clearPersistedState(getSpinnerHost(this)); }
}
