/** Slotted-control validation, size observation, render metrics and the content-error fallback: ALER-A10, ALER-A11. */
import { reportMissing } from '../scheduler.js';
import type { WarFeatureController } from '../../../base/features.js';
import type { WarAlert } from '../war-alert.js';
import type { AlertInternals } from './internals.js';

interface Watch {
  validated?: Element;
  sizeObserver?: ResizeObserver;
  sizeFrame: number;
  renderStarted: number;
  onValidity: (event: Event) => void;
}

const VALIDITY_EVENTS = ['input', 'change', 'invalid'];
const watches = new WeakMap<object, Watch>();

/** The monitoring state of one alert, created on first use. */
function getWatch(host: WarAlert): Watch {
  let watch = watches.get(host);
  if (!watch) {
    watch = {
      sizeFrame: 0,
      renderStarted: 0,
      onValidity: (event: Event) => {
        const control = event.currentTarget as Element;
        const invalid = [
          control,
          ...control.querySelectorAll('input, select, textarea'),
        ].find(
          (element) =>
            'validity' in element &&
            !(element as HTMLInputElement).validity.valid,
        ) as HTMLInputElement | undefined;
        (host as unknown as AlertInternals).validationText =
          invalid?.validationMessage ?? '';
      },
    };
    watches.set(host, watch);
  }
  return watch;
}

/** Marks the start of a render when a metrics callback is set. */
export function applyRenderStart(host: WarAlert): void {
  if (host.onMetrics) getWatch(host).renderStarted = performance.now();
}

/** Follows the validated control and the observed size, and reports the render time. */
export function sync(host: WarAlert): void {
  const watch = getWatch(host);
  syncValidation(host, watch);
  syncSize(host, watch);
  if (host.onMetrics && watch.renderStarted)
    host.onMetrics({
      name: 'render',
      duration: performance.now() - watch.renderStarted,
    });
}

function syncValidation(host: WarAlert, watch: Watch): void {
  const next = host.validationFor
    ? ((host.getRootNode() as Document).getElementById?.(host.validationFor) ??
      undefined)
    : undefined;
  if (next === watch.validated) return;
  for (const name of VALIDITY_EVENTS) {
    watch.validated?.removeEventListener(name, watch.onValidity, true);
    next?.addEventListener(name, watch.onValidity, true);
  }
  watch.validated = next;
}

function syncSize(host: WarAlert, watch: Watch): void {
  if (!(host.observeSize && host.open && host.isConnected)) {
    watch.sizeObserver?.disconnect();
    watch.sizeObserver = undefined;
    return;
  }
  if (watch.sizeObserver) return;
  if (typeof ResizeObserver === 'undefined') {
    reportMissing('ResizeObserver');
    return;
  }
  watch.sizeObserver = new ResizeObserver((entries) => {
    const rect = entries.at(-1)?.contentRect;
    if (!rect || watch.sizeFrame) return;
    watch.sizeFrame = requestAnimationFrame(() => {
      watch.sizeFrame = 0;
      (host as unknown as AlertInternals).emit('resize', {
        width: rect.width,
        height: rect.height,
      });
    });
  });
  watch.sizeObserver.observe(host);
}

/** Stops observing and drops the validated control. */
export function applyRelease(host: WarAlert): void {
  const watch = watches.get(host);
  if (!watch) return;
  watch.sizeObserver?.disconnect();
  watch.sizeObserver = undefined;
  if (watch.sizeFrame) cancelAnimationFrame(watch.sizeFrame);
  watch.sizeFrame = 0;
  for (const name of VALIDITY_EVENTS)
    watch.validated?.removeEventListener(name, watch.onValidity, true);
  watch.validated = undefined;
}

/** Listens for errors of slotted content while the alert is connected. */
export function createController(host: WarAlert): WarFeatureController {
  const onError = (event: Event): void => {
    if (!host.fallback || event.target === host) return;
    if ((event.target as Element).getAttribute?.('slot') === 'icon') return;
    host.reportContentError((event as ErrorEvent).error ?? event.type);
  };
  return {
    hostConnected() {
      host.addEventListener('error', onError, true);
      // Images that failed before this chunk loaded raised their error unseen.
      for (const image of host.querySelectorAll('img'))
        if (image.getAttribute('src') && image.complete && !image.naturalWidth)
          onError(Object.assign(new Event('error'), { target: image }));
    },
    hostDisconnected() {
      host.removeEventListener('error', onError, true);
    },
  };
}
