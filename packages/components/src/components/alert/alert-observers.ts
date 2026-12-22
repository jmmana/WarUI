import type * as Timing from './features/timing.js';
import type * as Actions from './features/actions.js';
import type { PropertyValues } from 'lit';
import type * as Monitoring from './features/monitoring.js';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';
import './alert-rules-api.js';
import './alert-visibility.js';

/** Executes releaseResources for WarAlert. */
export function applyReleaseResources(host: AlertHost): void {
  host.feature<typeof Actions>('actions')?.release(host as unknown as WarAlert);
  host.feature<typeof Monitoring>('monitoring')?.applyRelease(host as unknown as WarAlert);
  host.feature<typeof Timing>('timing')?.applyRelease(host as unknown as WarAlert);
}

/** Executes reportContentError for WarAlert. */
export function applyReportContentError(host: AlertHost, error: unknown): void {
  host.failed = true;
  host.contentErrorCallback?.(error);
  host.emit('content-error', { error });
}

/** Attaches controllers, resolves severity and state, and records render timing before an update. */
export function willUpdate(host: AlertHost, changed: PropertyValues<WarAlert>): void {
  // Attach the loaded controllers before host update runs their hooks.
  void host.rules;
  void host.placer;
  host.feature<typeof Monitoring>('monitoring')?.applyRenderStart(host as unknown as WarAlert);
  host.feature<typeof Timing>('timing')?.applyRequestSlot(host as unknown as WarAlert, changed);
  if (changed.has('inheritSeverity')) {
    if (host.inheritSeverity) host.severityContext.start();
    else host.severityContext.stop();
  }
}
