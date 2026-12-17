import type { ProgressBarHost } from './progress-host.js';
import type { WarProgressBar } from './war-progress-bar.js';

/** Handles formData callback for WarProgressBar. */
export function formData(host: ProgressBarHost, event: FormDataEvent): void {
  if (host.name && !host.disabled && !host.indeterminate)
    event.formData.append(host.name, String(host.range.now));
}

/** Executes setValue for WarProgressBar. */
export function setValue(host: ProgressBarHost, value: number): number {
  host.value = value;
  return host.range.now;
}

/** Executes increment for WarProgressBar. */
export function increment(host: ProgressBarHost, by = host.step): number {
  return host.setValue(host.range.now + by);
}

/** Executes complete for WarProgressBar. */
export function complete(host: ProgressBarHost): void {
  host.indeterminate = false;
  host.status = 'success';
  host.value = host.range.max;
}

/** Executes fail for WarProgressBar. */
export function fail(host: ProgressBarHost, message = ''): void {
  host.errorMessage = message;
  host.status = 'error';
}

/** Executes pause for WarProgressBar. */
export function pause(host: ProgressBarHost): void {
  if (host.status === 'active') host.status = 'paused';
}

/** Executes resume for WarProgressBar. */
export function resume(host: ProgressBarHost): void {
  if (host.status === 'paused') host.status = 'active';
}

/** Executes cancel for WarProgressBar. */
export function cancel(host: ProgressBarHost): void {
  host.status = 'cancelled';
}

/** Executes reset for WarProgressBar. */
export function reset(host: ProgressBarHost): void {
  host.status = 'active';
  host.errorMessage = '';
  host.value = host.shownValue = host.range.min;
  host.samples = [];
  host.startedAt = host.clock();
  host.removeAttribute('data-hidden');
  if (host.persistKey) host.store?.removeItem(host.persistKey);
}

/** Executes snapshot for WarProgressBar. */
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
