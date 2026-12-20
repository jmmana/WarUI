import type * as Actions from './features/actions.js';
import type { PropertyValues } from 'lit';
import type * as Monitoring from './features/monitoring.js';
import { releaseOpenSlot, requestOpenSlot } from './scheduler.js';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';
import './alert-rules-api.js';
import './alert-visibility.js';

/** Executes releaseResources for WarAlert. */
export function applyReleaseResources(host: AlertHost): void {
  host.feature<typeof Actions>('actions')?.release(host as unknown as WarAlert);
  host.feature<typeof Monitoring>('monitoring')?.release(host as unknown as WarAlert);
  releaseOpenSlot(host);
}

/** Executes reportContentError for WarAlert. */
export function applyReportContentError(host: AlertHost, error: unknown): void {
  host.failed = true;
  host.contentErrorCallback?.(error);
  host.emit('content-error', { error });
}

/** Handles onSlottedError callback for WarAlert. */
export function handleSlottedError(host: AlertHost, event: Event): void {
  if (!host.fallback || event.target === host) return;
  if ((event.target as Element).getAttribute?.('slot') === 'icon') return;
  host.reportContentError((event as ErrorEvent).error ?? event.type);
}

/** Executes willUpdate for WarAlert. */
export function willUpdate(host: AlertHost, changed: PropertyValues<WarAlert>): void {
  // Attach the loaded controllers before host update runs their hooks.
  void host.rules;
  void host.placer;
  host.feature<typeof Monitoring>('monitoring')?.begin(host as unknown as WarAlert);
  if (changed.has('open') && host.open) {
    const slot = requestOpenSlot(host, host.maxConcurrentOpen, () => {
      host.rateLimited = false;
    });
    host.rateLimited = !slot;
  }
  if (changed.has('open') && !host.open) releaseOpenSlot(host);
  if (changed.has('inheritSeverity')) {
    if (host.inheritSeverity) host.severityContext.start();
    else host.severityContext.stop();
  }
}
