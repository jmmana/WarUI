import type { ProgressBarHost } from './progress-host.js';

/**
 * Handles formData callback for WarProgressBar.
 * @exception sync-public-contract: form formdata listener must append during the dispatch.
 */
export function formData(host: ProgressBarHost, event: FormDataEvent): void {
  if (host.name && !host.disabled && !host.indeterminate)
    event.formData.append(host.name, String(host.range.now));
}

/**
 * Executes setValue for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.setValue() returns the result to the caller at once.
 */
export function setValue(host: ProgressBarHost, value: number): number {
  host.value = value;
  return host.range.now;
}

/**
 * Executes increment for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.increment() returns the result to the caller at once.
 */
export function increment(host: ProgressBarHost, by = host.step): number {
  return host.setValue(host.range.now + by);
}

/**
 * Executes complete for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.complete(): callers read state right after the call.
 */
export function complete(host: ProgressBarHost): void {
  host.indeterminate = false;
  host.status = 'success';
  host.value = host.range.max;
}

/**
 * Executes fail for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.fail(): callers read state right after the call.
 */
export function fail(host: ProgressBarHost, message = ''): void {
  host.errorMessage = message;
  host.status = 'error';
}

/**
 * Executes pause for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.pause(): callers read state right after the call.
 */
export function pause(host: ProgressBarHost): void {
  if (host.status === 'active') host.status = 'paused';
}

/**
 * Executes resume for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.resume(): callers read state right after the call.
 */
export function resume(host: ProgressBarHost): void {
  if (host.status === 'paused') host.status = 'active';
}

/**
 * Executes cancel for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.cancel(): callers read state right after the call.
 */
export function cancel(host: ProgressBarHost): void {
  host.status = 'cancelled';
}

/**
 * Executes reset for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.reset(): callers read state right after the call.
 */
export function reset(host: ProgressBarHost): void {
  host.status = 'active';
  host.errorMessage = '';
  host.value = host.shownValue = host.range.min;
  host.samples = [];
  host.startedAt = host.clock();
  host.removeAttribute('data-hidden');
  if (host.persistKey) host.store?.removeItem(host.persistKey);
}

/**
 * Executes snapshot for WarProgressBar.
 * @exception sync-public-contract: public method WarProgressBar.snapshot() returns the result to the caller at once.
 */
export function snapshot(host: ProgressBarHost): { value: number; min: number; max: number; percent: number; state: string; text: string; renders: number; } {
  const { min, max, now, ratio } = host.range;
  return {
    value: now,
    min,
    max,
    percent: host.percent(ratio),
    state: host.state,
    text: host.valueText,
    renders: host.renders,
  };
}
