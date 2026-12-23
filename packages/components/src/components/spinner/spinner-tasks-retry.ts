import { getFailureText } from './spinner-role-semantics.js';
import { clamp,enumOr } from '../../base/variants.js';
import { DEFAULT_OUTCOME_MS,DEFAULT_SLOW_AFTER_MS,OUTCOMES } from './spinner-constants.js';
import type { WarSpinnerTask,WarSpinnerTaskSummary } from './spinner-control.js';
import { clearPersisted,defaultEtaEstimator,summarizeTasks } from './spinner-control.js';
import type { SpinnerHost } from './spinner-host.js';
import type { WarSpinnerOutcome } from './spinner-types.js';
import { setTimer, clearTimer, resetEscalation, syncSchedule } from './spinner-timers-escalation.js';
import { closeOutcomeState } from './spinner-visibility-requests.js';

/** Executes retry for WarSpinner. */
export function handleRetry(host: SpinnerHost): boolean {
  if (host.retrying || !host.retryAvailable) return false;
  host.retrying = true;
  try {
    const attempt = host.attempts + 1;
    const proceed = host.emit(
      'retry',
      { attempt, maxRetries: retryLimit(host) },
      { cancelable: true },
    );
    if (!proceed) return false;
    host.attempts = attempt;
    closeOutcomeState(host);
    host.activeSince = Date.now();
    resetEscalation(host);
    host.active = true;
    host.revision += 1;
    syncSchedule(host);
    return true;
  } finally {
    host.retrying = false;
  }
}

/** Computes tasks for WarSpinner. */
export function tasks(host: SpinnerHost): readonly WarSpinnerTask[] {
  const now = Date.now();
  const after = clamp(host.slowAfter, 0, 3600000, DEFAULT_SLOW_AFTER_MS);
  return [...host.taskMap.values()].map((task) => ({
    ...task,
    slow: task.state === 'running' && now - task.startedAt >= after,
  }));
}

/** Computes taskSummary for WarSpinner. */
export function taskSummary(host: SpinnerHost): WarSpinnerTaskSummary {
  return summarizeTasks(host.tasks);
}

/** Executes addTask for WarSpinner. */
export function createTask(host: SpinnerHost, name: string): boolean {
  if (typeof name !== 'string' || name === '') return false;
  const all = [...host.taskMap.values()];
  if (all.length > 0 && all.every((task) => task.state !== 'running')) {
    closeTaskTimers(host);
    host.taskMap.clear();
  }
  if (host.taskMap.has(name)) return false;
  host.taskMap.set(name, {
    name,
    state: 'running',
    startedAt: Date.now(),
    slow: false,
  });
  applyTaskTimer(host, name);
  closeOutcomeState(host);
  if (!host.active) {
    host.nextReason = 'tasks';
    host.active = true;
  }
  tasksChanged(host);
  return true;
}

/** Executes completeTask for WarSpinner. */
export function handleCompleteTask(host: SpinnerHost, name: string, result?: unknown): boolean {
  return handleFinishTask(host, name, 'done', result);
}

/** Executes failTask for WarSpinner. */
export function handleFailTask(host: SpinnerHost, name: string, reason?: unknown): boolean {
  return handleFinishTask(host, name, 'failed', reason);
}

/** Executes finishTask for WarSpinner. */
export function handleFinishTask(host: SpinnerHost, name: string, state: 'done' | 'failed', result: unknown,): boolean {
  const task = host.taskMap.get(name);
  if (!task || task.state !== 'running') return false;
  task.state = state;
  task.endedAt = Date.now();
  task.result = result;
  clearTimer(host, `task:${name}`);
  tasksChanged(host);
  const summary = host.taskSummary;
  if (summary.running === 0) {
    if (summary.failed.length > 0)
      void host.showOutcome(
        'error',
        `${getFailureText(host)}: ${summary.failed.join(', ')}`,
      );
    else void host.hide('tasks');
  }
  return true;
}

/** Executes armTaskTimer for WarSpinner. */
export function applyTaskTimer(host: SpinnerHost, name: string): void {
  const task = host.taskMap.get(name);
  if (!task || task.state !== 'running' || !host.isConnected) return;
  const after = clamp(host.slowAfter, 0, 3600000, DEFAULT_SLOW_AFTER_MS);
  setTimer(host, 
    `task:${name}`,
    Math.max(0, after - (Date.now() - task.startedAt)),
    () => tasksChanged(host),
  );
}

/** Executes armTaskTimers for WarSpinner. */
export function applyTaskTimers(host: SpinnerHost): void {
  for (const name of host.taskMap.keys()) applyTaskTimer(host, name);
}

/** Executes clearTaskTimers for WarSpinner. */
export function closeTaskTimers(host: SpinnerHost): void {
  for (const name of host.taskMap.keys()) clearTimer(host, `task:${name}`);
}

/** Executes tasksChanged for WarSpinner. */
export function tasksChanged(host: SpinnerHost): void {
  const summary = host.taskSummary;
  host.determinate = true;
  host.min = 0;
  host.max = 100;
  host.value = Math.round(summary.progress * 100);
  host.revision += 1;
  host.emit('taskchange', summary);
}

/** Computes eta for WarSpinner. */
export function eta(host: SpinnerHost): number | undefined {
  if (!host.determinate) return undefined;
  try {
    const estimate = (host.etaEstimator ?? defaultEtaEstimator)(
      host.samples,
      Date.now(),
    );
    return typeof estimate === 'number' && Number.isFinite(estimate)
      ? Math.max(0, estimate)
      : undefined;
  } catch {
    return undefined;
  }
}

/** Executes clearPersistedState for WarSpinner. */
export function clearPersistedState(host: SpinnerHost): void {
  if (host.persistedKey) clearPersisted(host.persistedKey);
  else if (host.persistKey) clearPersisted(host.persistKey);
  host.persistedKey = undefined;
}

/** Computes resolvedOutcome for WarSpinner. */
export function resolvedOutcome(host: SpinnerHost): WarSpinnerOutcome | undefined {
  return enumOr(host.outcome, OUTCOMES, undefined);
}

/** Executes armOutcome for WarSpinner. */
export function applyOutcome(host: SpinnerHost): void {
  clearTimer(host, 'outcome');
  if (!host.resolvedOutcome || !host.isConnected || host.retryAvailable) return;
  const duration = clamp(host.outcomeDuration, 0, 600000, DEFAULT_OUTCOME_MS);
  if (duration > 0)
    setTimer(host, 'outcome', duration, () => void host.hide('outcome'));
}

/** Computes retryLimit for WarSpinner. */
export function retryLimit(host: SpinnerHost): number {
  return typeof host.maxRetries === 'number' &&
    Number.isFinite(host.maxRetries) &&
    host.maxRetries >= 0
    ? Math.floor(host.maxRetries)
    : Number.POSITIVE_INFINITY;
}

/** Computes retryCount for WarSpinner. */
export function retryCount(host: SpinnerHost): number {
  return host.attempts;
}

/** Computes retryAvailable for WarSpinner. */
export function handleRetryAvailable(host: SpinnerHost): boolean {
  return (
    host.retryable &&
    host.resolvedOutcome === 'error' &&
    host.attempts < retryLimit(host)
  );
}
