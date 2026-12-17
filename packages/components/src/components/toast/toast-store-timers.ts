import { warnToast } from './toast-warnings.js';
import { readingTime } from './toast-i18n.js';
import type { WarToastContent, WarToastDismissReason, WarToastEventName, WarToastState, WarToastType, WarToastTypeName } from './toast-store-types.js';
import type { WarToastClose, WarToastEvent, WarToastHandle, WarToastOptions, WarToastPatch, WarToastPromiseMessages, WarToastPromiseOptions } from './toast-store-options.js';
import type { Item, WarToastTimerEventType, WarToastTimingStep } from './toast-store-config.js';
import { customTypes, historyReason } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Updates the loading toast when the tracked promise resolves or rejects. */
function bindPromiseSettlement<T>(work: Promise<T>, handle: WarToastHandle, messages: WarToastPromiseMessages<T>, rest: Omit<WarToastPromiseOptions, 'signal' | 'cancellable' | 'cancelLabel'>): void {
  const settle = (type: WarToastType, message: string) => {
    handle.update({ type, message, duration: rest.duration, action: rest.action });
    messages.finally?.();
  };
  work.then(
    (value) => {
      const { success } = messages;
      settle('success', typeof success === 'function' ? success(value) : success);
    },
    (reason: unknown) => {
      const { error, cancelled } = messages;
      if ((reason as Error | undefined)?.name === 'AbortError')
        settle('neutral', cancelled ?? 'Cancelled');
      else
        settle('error', typeof error === 'function' ? error(reason) : error);
    },
  );
}

/** Executes promise for ToasterStore. */
export function promise<T>(host: ToasterStoreHost, input: Promise<T> | ((signal: AbortSignal) => Promise<T>), messages: WarToastPromiseMessages<T>, options: WarToastPromiseOptions = {},): { handle: WarToastHandle; unwrap: () => Promise<T> } {
  const { signal, cancellable, cancelLabel, ...rest } = options;
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  const source =
    typeof input === 'function' ? input(controller.signal) : input;
  const work = new Promise<T>((resolve, reject) => {
    const cancel = () =>
      reject(new DOMException('The toast was cancelled', 'AbortError'));
    if (controller.signal.aborted) cancel();
    else controller.signal.addEventListener('abort', cancel, { once: true });
    source.then(resolve, reject);
  });
  const handle = host.show(messages.loading, {
    ...rest,
    type: 'loading',
    action: cancellable
      ? {
          id: 'cancel',
          label: cancelLabel ?? 'Cancel',
          onClick: () => {
            abort();
            return false;
          },
        }
      : rest.action,
  });
  bindPromiseSettlement(work, handle, messages, rest);
  return { handle, unwrap: () => work };
}

/** Applies duration scaling, reduced-motion multiplier, and min/max clamping. */
function clampDurationValue(host: ToasterStoreHost, value: number, durationScale: number, trace: WarToastTimingStep[], note: (step: WarToastTimingStep['step'], v: number) => void): number {
  const { minDuration, maxDuration } = host.config;
  value *= durationScale > 0 ? durationScale : 1;
  note('scale', value);
  const slower = host.config.reducedMotionDurationMultiplier;
  if (slower > 0 && slower !== 1 && host.isReducedMotion()) {
    value *= slower;
    note('reduced', value);
  }
  if (minDuration > 0) value = Math.max(value, minDuration);
  if (maxDuration > 0) value = Math.min(value, maxDuration);
  note('clamp', value);
  note('final', Math.round(value));
  host.lastTrace = trace;
  return Math.round(value);
}

/** Executes durationFor for ToasterStore. */
export function durationFor(host: ToasterStoreHost, type: WarToastTypeName, options: WarToastOptions, message: WarToastContent,): number {
  const { duration } = options;
  const { readingSpeed, actionDuration, durationScale } = host.config;
  const trace: WarToastTimingStep[] = [];
  const note = (step: WarToastTimingStep['step'], value: number) => {
    if (host.config.debugTiming) trace.push({ step, value });
  };
  note('requested', typeof duration === 'number' ? duration : Number.NaN);
  let fallback =
    host.config.durationByType[type as WarToastType] ??
    customTypes.get(type)?.duration ??
    (type === 'loading' ? Infinity : host.config.defaultDuration);
  note('type', fallback);
  if (readingSpeed > 0) {
    const text = [message, options.description]
      .map((part) =>
        typeof part === 'string' ? part : (part?.textContent ?? ''),
      )
      .join(' ');
    const words = text.split(/\s+/).filter(Boolean).length;
    fallback += Math.round((words * 60000) / readingSpeed);
    note('reading', fallback);
  }
  if (options.action || options.actions?.length || options.input) {
    if (actionDuration === 'persistent') fallback = Infinity;
    if (actionDuration === 'extend') fallback += 5000;
    note('action', fallback);
  }
  let value: number;
  if (options.persistent) value = Infinity;
  else if (duration === 'auto') {
    const text = [message, options.description]
      .map((part) =>
        typeof part === 'string' ? part : (part?.textContent ?? ''),
      )
      .join(' ');
    const language = options.lang ?? host.config.locale ?? 'en';
    const reading = host.config.computeDuration
      ? host.config.computeDuration(text, language)
      : readingTime(text, host.config.readingRates);
    value = Math.max(reading + 1500, 2000);
    note('reading', value);
  } else value = duration ?? fallback;
  if (Number.isNaN(value) || value < 0) {
    warnToast('WT-W002', `invalid duration ${value}; using the default.`);
    value = fallback;
  }
  if (value === 0 || !Number.isFinite(value)) return Infinity;
  return clampDurationValue(host, value, durationScale, trace, note);
}

/** Executes after for ToasterStore. */
export function after(host: ToasterStoreHost, item: Item, delay: number, run: () => void): void {
  host.clock.clearTimeout(item.phase);
  if (delay <= 0) run();
  else item.phase = host.clock.setTimeout(run, delay);
}

/** Executes startTimer for ToasterStore. */
export function startTimer(host: ToasterStoreHost, item: Item, kind: WarToastTimerEventType = 'start'): void {
  host.stopTimer(item);
  if (!Number.isFinite(item.remaining)) return;
  item.startedAt = host.clock.now();
  host.timer(kind, item);
  item.timer = host.clock.setTimeout(() => {
    item.timer = undefined;
    item.remaining = 0;
    host.timer('timeout', item);
    host.dismiss(item.snapshot.id, { reason: 'timeout' });
  }, item.remaining);
}

/** Executes stopTimer for ToasterStore. */
export function stopTimer(host: ToasterStoreHost, item: Item): void {
  if (item.timer === undefined) return;
  host.clock.clearTimeout(item.timer);
  item.timer = undefined;
  item.remaining = Math.max(
    0,
    item.remaining - (host.clock.now() - item.startedAt),
  );
}

/** Executes restart for ToasterStore. */
export function restart(host: ToasterStoreHost, item: Item): void {
  const running = item.snapshot.state === 'visible';
  host.stopTimer(item);
  item.remaining = item.snapshot.duration;
  if (running) host.startTimer(item, 'reset');
}

