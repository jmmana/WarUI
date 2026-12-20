import type { ButtonGroupHost } from './button-group-host.js';
import {
  observeButtonGroupSize,
  observeButtonGroupVisibility,
} from './button-group-reliability.js';

/** Executes releaseObservers for WarButtonGroup. */
export function releaseObservers(host: ButtonGroupHost): void {
  host.resizeUnsub?.();
  host.resizeUnsub = undefined;
  host.visibilityUnsub?.();
  host.visibilityUnsub = undefined;
}
/** Executes syncObservers for WarButtonGroup. */
export function syncObservers(host: ButtonGroupHost): void {
  host.releaseObservers();
  if (!host.isConnected) return;
  if (host.resizeMode !== 'none') {
    host.resizeUnsub = observeButtonGroupSize(host, ({ width, height }) => {
      if (width === 0 && height === 0) return;
      if (
        host.lastObservedSize &&
        host.lastObservedSize.width === width &&
        host.lastObservedSize.height === height
      ) {
        return;
      }
      host.lastObservedSize = { width, height };
      if (host.resizeMode === 'adapt' && host.minSize > 0) {
        const nextCompact = width < host.minSize;
        if (nextCompact !== host.compact) host.compact = nextCompact;
      } else if (host.compact) {
        host.compact = false;
      }
      host.measure(width);
    });
  }
  if (host.lazyParts && !host.partsReady) {
    host.visibilityUnsub = observeButtonGroupVisibility(host, (visible) => {
      if (!visible) return;
      host.partsReady = true;
      host.visibilityUnsub?.();
      host.visibilityUnsub = undefined;
    });
  } else if (!host.lazyParts) {
    host.partsReady = true;
  }
}
/** Executes restoreFocusIfInside for WarButtonGroup. */
export function restoreFocusIfInside(host: ButtonGroupHost): void {
  const active = host.ownerDocument.activeElement;
  if (
    active &&
    (active === host ||
      host.contains(active) ||
      host.shadowRoot?.contains(active)) &&
    host.focusReturn?.isConnected
  ) {
    host.focusReturn.focus();
  }
}
/** Executes applyButtonFormatter for WarButtonGroup. */
export function applyButtonFormatter(
  host: ButtonGroupHost,
  button: HTMLElement,
): void {
  const formatter = host.buttonFormatter;
  if (typeof formatter !== 'function') return;
  const raw = host.text(button);
  try {
    const formatted = String(formatter(button, raw));
    host.lastGoodLabels.set(button, formatted);
    if (button.getAttribute('label') !== formatted) {
      button.setAttribute('label', formatted);
    }
  } catch (error) {
    const lastGood = host.lastGoodLabels.get(button);
    if (lastGood !== undefined && button.getAttribute('label') !== lastGood) {
      button.setAttribute('label', lastGood);
    }
    host.captureError('formatter', error, true);
  }
}
/** Executes reportError for WarButtonGroup. */
export function reportError(
  host: ButtonGroupHost,
  source: string,
  error: unknown,
  recoverable = true,
): void {
  host.captureError(source, error, recoverable);
}
/** Executes captureError for WarButtonGroup. */
export function captureError(
  host: ButtonGroupHost,
  source: string,
  error: unknown,
  recoverable: boolean,
): void {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : 'Unknown error';
  const count = (host.errorInfo?.count ?? 0) + 1;
  host.errorInfo = { source, message, count };
  host.recordWarning(`error (${source}): ${message}`);
  host.emit('button-group-error', {
    source,
    message,
    error,
    recoverable,
  });
}
/** Executes retry for WarButtonGroup. */
export function retry(host: ButtonGroupHost): boolean {
  if (!host.errorInfo) return false;
  host.errorInfo = undefined;
  host.requestUpdate();
  return true;
}
/** Executes pause for WarButtonGroup. */
export function pause(host: ButtonGroupHost): void {
  host.isPaused = true;
}
/** Executes resume for WarButtonGroup. */
export function resume(host: ButtonGroupHost): void {
  if (!host.isPaused) return;
  host.isPaused = false;
  if (host.pendingWhilePaused) {
    host.pendingWhilePaused = false;
    host.requestUpdate();
  }
}
/** Executes updateData for WarButtonGroup. */
export async function updateData(
  host: ButtonGroupHost,
  patch: Record<string, unknown>,
): Promise<boolean> {
  const allowed = new Set([
    'label',
    'mode',
    'value',
    'values',
    'orientation',
    'disabled',
    'readOnly',
    'loading',
    'partial',
    'invalid',
    'maxPoints',
    'sampling',
    'windowing',
    'windowOffset',
    'animated',
    'emptyContent',
    'partialContent',
    'invalidContent',
    'fixedLocale',
    'renderBudget',
    'minSize',
    'resizeMode',
  ]);
  for (const [key, value] of Object.entries(patch)) {
    if (allowed.has(key)) {
      (host as unknown as Record<string, unknown>)[key] = value;
    }
  }
  return host.updateComplete;
}
/** Executes destroy for WarButtonGroup. */
export function destroy(host: ButtonGroupHost): void {
  host.restoreFocusIfInside();
  host.stopAll();
  host.releaseObservers();
  host.eventsRing.clear();
  host.warningsRing.clear();
  host.remove();
}
/** Executes registerFeature for WarButtonGroup. */
export function registerFeature(
  host: ButtonGroupHost,
  name: string,
  loader: () => Promise<unknown>,
): void {
  host.features.set(name, { loader, state: 'idle', loads: 0 });
}
/** Executes loadFeature for WarButtonGroup. */
export async function loadFeature(
  host: ButtonGroupHost,
  name: string,
): Promise<boolean> {
  const entry = host.features.get(name);
  if (!entry) return false;
  if (entry.state === 'ready') return true;
  if (entry.pending) return entry.pending;
  entry.state = 'loading';
  entry.loads += 1;
  host.loadingFeature = name;
  const promise = Promise.resolve()
    .then(() => entry.loader())
    .then(
      (result) => {
        entry.result = result;
        entry.state = 'ready';
        entry.pending = undefined;
        if (host.loadingFeature === name) host.loadingFeature = null;
        host.requestUpdate();
        return true;
      },
      (error: unknown) => {
        entry.state = 'failed';
        entry.pending = undefined;
        if (host.loadingFeature === name) host.loadingFeature = null;
        host.captureError(`feature:${name}`, error, true);
        return false;
      },
    );
  entry.pending = promise;
  return promise;
}
/** Executes getFeatureResult for WarButtonGroup. */
export function getFeatureResult(host: ButtonGroupHost, name: string): unknown {
  return host.features.get(name)?.result;
}
