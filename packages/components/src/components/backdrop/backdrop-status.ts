import type * as Spotlight from './features/spotlight.js';
import { devWarn } from '../../base/dev-warn.js';
import { MAX_DELAY, parseBackground, parseMs } from './backdrop-values.js';
import type { BackdropHost } from './backdrop-host.js';
import { getBackdropInternals } from './backdrop-internals.js';
import type { WarBackdrop } from './war-backdrop.js';
import './backdrop-visibility.js';
import { getT, getNum, emitValue } from './backdrop-locale.js';
import { applyLater } from './backdrop-motion.js';

/** Executes pending for WarBackdrop. */
export function computePending(host: BackdropHost, count: number): string {
  const one = new Intl.PluralRules(host.i18n.locale).select(count) === 'one';
  return getT(host, one ? 'backdropPendingOne' : 'backdropPendingOther', {
    count: getNum(host, count),
  });
}

/** Executes throttleProgress for WarBackdrop. */
export function applyThrottleProgress(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  const value = host.progress;
  const apply = (): void => {
    internals.lastProgressAt = Date.now();
    host.shownProgress =
      typeof value === 'number' && Number.isFinite(value)
        ? Math.min(Math.max(value, 0), 100)
        : undefined;
  };
  const wait = internals.lastProgressAt + 100 - Date.now();
  if (host.shownProgress === undefined || wait <= 0) {
    applyLater(host, 'progress');
    apply();
  } else applyLater(host, 'progress', apply, wait);
}

/** Executes statusOpen for WarBackdrop. */
export function applyStatusOpen(self: BackdropHost): void {
  const internals = getBackdropInternals(self);
  self.failed = false;
  self.succeeded = false;
  self.canCancel = false;
  const cancel = parseMs(self.cancelAfter, 0, MAX_DELAY * 6);
  if (cancel) applyLater(self, 'cancel', () => (self.canCancel = true), cancel);
  applyArmTimeout(self);
  const host = getContainer(self) ?? self.ownerDocument.body;
  if (host && self.loading) {
    internals.busyHost = host;
    host.setAttribute('aria-busy', 'true');
  }
  emitValue(self, 
    self.message ||
      self.busyText ||
      (self.loading ? getT(self, 'backdropLoading') : ''),
  );
}

/** Executes statusClose for WarBackdrop. */
export function applyStatusClose(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  for (const name of ['cancel', 'timeout', 'success']) applyLater(host, name);
  internals.busyHost?.removeAttribute('aria-busy');
  internals.busyHost = undefined;
  emitValue(host, 
    host.loading ? (host.doneText ?? getT(host, 'backdropFinished')) : '',
  );
}

/** Executes armTimeout for WarBackdrop. */
export function applyArmTimeout(host: BackdropHost): void {
  const ms = parseMs(host.timeout, 0, MAX_DELAY * 6);
  applyLater(host, 'timeout');
  if (ms)
    applyLater(host, 
      'timeout',
      () => {
        host.failed = true;
        host.emit('timeout', { after: ms });
        emitValue(host, host.errorMessage || getT(host, 'backdropError'));
      },
      ms,
    );
}

/** Executes retry for WarBackdrop. */
export function applyRetry(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  host.failed = false;
  internals.lastAnnounced = '';
  host.emit('retry', {});
  applyArmTimeout(host);
  emitValue(host, host.message || host.busyText || getT(host, 'backdropLoading'));
}

/** Computes pending for WarBackdrop. */
export function getPending(host: BackdropHost): number {
  return host.pendingCount;
}

/** Executes beginLoading for WarBackdrop. */
export function handleLoading(host: BackdropHost): number {
  host.pendingCount++;
  host.emit('count-change', { pending: host.pendingCount });
  if (host.pendingCount === 1) void host.show();
  return host.pendingCount;
}

/** Executes endLoading for WarBackdrop. */
export function applyLoading(host: BackdropHost): number {
  if (host.pendingCount === 0) return 0;
  host.pendingCount--;
  host.emit('count-change', { pending: host.pendingCount });
  if (host.pendingCount === 0) void host.hide();
  return host.pendingCount;
}

/** Executes succeed for WarBackdrop. */
export function isSucceed(host: BackdropHost): Promise<boolean> {
  host.succeeded = true;
  host.failed = false;
  applyLater(host, 'timeout');
  emitValue(host, host.doneText ?? getT(host, 'backdropFinished'));
  return new Promise((resolve) => {
    applyLater(host, 
      'success',
      () => {
        void host.hide().then(resolve);
      },
      parseMs(host.successDuration, 800, 10_000),
    );
  });
}

/** Executes container for WarBackdrop. */
export function getContainer(host: BackdropHost): HTMLElement | undefined {
  const value = host.container;
  let found: Element | null | undefined;
  if (typeof Element !== 'undefined' && value instanceof Element) found = value;
  else if (typeof value === 'string' && value.trim()) {
    try {
      found =
        host.parentElement?.closest(value) ??
        (host.getRootNode() as Document | ShadowRoot).querySelector?.(value);
    } catch {
      devWarn('war-backdrop', `invalid container selector "${value}".`);
    }
  }
  if (typeof HTMLElement === 'undefined' || !(found instanceof HTMLElement))
    return undefined;
  if (!found.contains(host)) {
    devWarn(
      'war-backdrop',
      'the container must contain the backdrop; covering the page instead.',
    );
    return undefined;
  }
  return found;
}

/** Executes holdContainer for WarBackdrop. */
export function applyHoldContainer(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  const element = getContainer(host);
  if (internals.positioned && internals.positioned.element !== element)
    applyReleaseContainer(host);
  if (!element || internals.positioned) return;
  const view = host.ownerDocument.defaultView;
  const position = view?.getComputedStyle(element).position;
  if (!position || position === 'static') {
    internals.positioned = { element, previous: element.style.position };
    element.style.position = 'relative';
  }
}

/** Executes releaseContainer for WarBackdrop. */
export function applyReleaseContainer(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  if (!internals.positioned) return;
  const { element, previous } = internals.positioned;
  internals.positioned = undefined;
  if (previous) element.style.position = previous;
  else element.style.removeProperty('position');
}

/** Executes startTracking for WarBackdrop. */
export function applyTracking(host: BackdropHost): void {
  host.feature<typeof Spotlight>('spotlight')?.startTracking(host as unknown as WarBackdrop);
}

/** Executes stopTracking for WarBackdrop. */
export function updateTracking(host: BackdropHost): void {
  host.feature<typeof Spotlight>('spotlight')?.stopTracking(host as unknown as WarBackdrop);
}

/** Executes measure for WarBackdrop. */
export function measure(host: BackdropHost): void {
  host.feature<typeof Spotlight>('spotlight')?.measure(host as unknown as WarBackdrop);
}

/** Executes loadImage for WarBackdrop. */
export function loadImage(host: BackdropHost): void {
  const internals = getBackdropInternals(host);
  const fill = parseBackground(host.background);
  if (!fill || fill.kind !== 'image' || !host.visible) return;
  if (internals.requestedImage === fill.url) return;
  const url = (internals.requestedImage = fill.url);
  void host.imageLoader(url).then(
    (ok) => applyImageDone(host, url, ok),
    () => applyImageDone(host, url, false),
  );
}

/** Executes imageDone for WarBackdrop. */
export function applyImageDone(host: BackdropHost, url: string, ok: boolean): void {
  const internals = getBackdropInternals(host);
  if (internals.requestedImage !== url) return;
  if (ok) {
    host.loadedImage = url;
    host.failedImage = undefined;
  } else {
    host.failedImage = url;
    host.loadedImage = undefined;
    host.emit('background-error', { background: url });
  }
}
