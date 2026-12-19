import type * as Actions from './features/actions.js';
import type { PropertyValues } from 'lit';
import { releaseOpenSlot, reportMissing, requestOpenSlot } from './scheduler.js';
import type { AlertHost } from './alert-host.js';
import type { WarAlert } from './war-alert.js';
import './alert-rules-api.js';
import './alert-visibility.js';

/** Handles onValidity callback for WarAlert. */
export function handleValidity(host: AlertHost, event: Event): void {
  const control = event.currentTarget as Element;
  const invalid = [
    control,
    ...control.querySelectorAll('input, select, textarea'),
  ].find(
    (element) =>
      'validity' in element && !(element as HTMLInputElement).validity.valid,
  ) as HTMLInputElement | undefined;
  host.validationText = invalid?.validationMessage ?? '';
}

/** Executes syncValidation for WarAlert. */
export function syncValidation(host: AlertHost): void {
  const next = host.validationFor
    ? ((host.getRootNode() as Document).getElementById?.(
        host.validationFor,
      ) ?? undefined)
    : undefined;
  if (next === host.validated) return;
  for (const name of ['input', 'change', 'invalid']) {
    host.validated?.removeEventListener(name, host.handleValidity, true);
    next?.addEventListener(name, host.handleValidity, true);
  }
  host.validated = next;
}

/** Executes syncSizeObserver for WarAlert. */
export function syncSizeObserver(host: AlertHost): void {
  const wanted = host.observeSize && host.open && host.isConnected;
  if (!wanted) {
    host.sizeObserver?.disconnect();
    host.sizeObserver = undefined;
    return;
  }
  if (host.sizeObserver) return;
  if (typeof ResizeObserver === 'undefined') {
    reportMissing('ResizeObserver');
    return;
  }
  host.sizeObserver = new ResizeObserver((entries) => {
    const rect = entries.at(-1)?.contentRect;
    if (!rect || host.sizeFrame) return;
    host.sizeFrame = requestAnimationFrame(() => {
      host.sizeFrame = 0;
      host.emit('resize', { width: rect.width, height: rect.height });
    });
  });
  host.sizeObserver.observe(host);
}

/** Executes releaseResources for WarAlert. */
export function applyReleaseResources(host: AlertHost): void {
  host.feature<typeof Actions>('actions')?.release(host as unknown as WarAlert);
  host.sizeObserver?.disconnect();
  host.sizeObserver = undefined;
  if (host.sizeFrame) cancelAnimationFrame(host.sizeFrame);
  host.sizeFrame = 0;
  for (const name of ['input', 'change', 'invalid'])
    host.validated?.removeEventListener(name, host.handleValidity, true);
  host.validated = undefined;
  releaseOpenSlot(host);
}

/** Executes report for WarAlert. */
export function applyReport(host: AlertHost, name: string, since: number): void {
  host.onMetrics?.({ name, duration: performance.now() - since });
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
  void host.getRules;
  void host.getPlacer;
  if (host.onMetrics) host.renderStarted = performance.now();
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
