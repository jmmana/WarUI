import type { PropertyValues } from 'lit';
import { finite } from './progress-util.js';
import type { ProgressBarHost } from './progress-host.js';

/** Executes notify for WarProgressBar. */
export function notify(host: ProgressBarHost, name: string, detail: Record<string, unknown>): void {
  host.dispatchEvent(
    new CustomEvent(name, { detail, bubbles: true, composed: true }),
  );
  host.onUsage?.(name, detail);
}

/** Executes accept for WarProgressBar. @exception default-path */
export function accept(host: ProgressBarHost, changed: PropertyValues): void {
  const next = finite(host.value, finite(host.min, 0));
  if (!host.hasUpdated) {
    host.shownValue = next;
    return;
  }
  if (!changed.has('value')) return;
  if (host.monotonic && next < host.shownValue) return;
  const wait = host.lastPaint + host.throttle - host.clock();
  if (host.throttle > 0 && wait > 0 && next < host.range.max) {
    host.later('throttle', wait, () => {
      host.lastPaint = host.clock();
      host.shownValue = host.value;
    });
    return;
  }
  clearTimeout(host.timers.get('throttle'));
  host.lastPaint = host.clock();
  if (host.countUp > 0) host.count(host.shownValue, next);
  host.shownValue = next;
}

/** Executes count for WarProgressBar. */
export function count(host: ProgressBarHost, from: number, to: number): void {
  const view = host.ownerDocument.defaultView;
  if (view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  cancelAnimationFrame(host.frame);
  const start = host.clock();
  host.counted = from;
  const step = () => {
    const t = Math.min(1, (host.clock() - start) / host.countUp);
    host.counted = t < 1 ? Math.round(from + (to - from) * t) : null;
    if (t < 1) host.frame = requestAnimationFrame(step);
  };
  host.frame = requestAnimationFrame(step);
}

/** Executes willUpdate for WarProgressBar. @exception default-path */
export function willUpdate(host: ProgressBarHost, changed: PropertyValues): void {
  host.accept(changed);
  if (changed.has('value') || changed.has('shownValue'))
    host.samples = [
      ...host.samples.slice(-9),
      { at: host.clock(), value: host.range.now },
    ];
  host.announce(changed);
}

/** Executes announce for WarProgressBar. @exception default-path */
export function announce(host: ProgressBarHost, changed: PropertyValues): void {
  const state = host.state;
  const every = Math.min(100, Math.max(1, finite(host.announceEvery, 25)));
  const failed = state === 'error';
  const milestone = failed
    ? -2
    : state === 'paused'
      ? -3
      : state === 'cancelled'
        ? -4
        : host.indeterminate
          ? -1
          : state === 'complete'
            ? Infinity
            : Math.floor((host.range.ratio * 100) / every);
  if (milestone === host.milestone && !changed.has('errorMessage')) return;
  const first = !host.hasUpdated;
  host.milestone = milestone;
  if (failed) host.announcement = host.failure;
  else if (first || milestone === 0 || milestone === -1)
    host.announcement = '';
  else if (milestone === Infinity)
    host.announcement = host.text('progressBarComplete');
  else if (host.describeChanges)
    host.announcement = `${host.display}, ${host.delta(host.range.now - host.spoken)}`;
  else if (milestone < 0) host.announcement = host.valueText;
  else host.announcement = host.display;
  host.spoken = host.range.now;
}

/** Executes updated for WarProgressBar. @exception default-path */
export function updated(host: ProgressBarHost, changed: PropertyValues): void {
  host.renders++;
  const state = host.state;
  const { now, max } = host.range;
  host.setAttribute('data-state', state);
  if (changed.has('shownValue') && changed.get('shownValue') !== undefined) {
    host.notify('war-change', { value: now });
    if (host.persistKey) host.store?.setItem(host.persistKey, String(now));
  }
  if (state === host.lastState) return;
  const previous = host.lastState;
  host.lastState = state;
  if (!previous) return;
  host.notify('war-state-change', { state, previous });
  if (state !== 'complete') {
    clearTimeout(host.timers.get('hide'));
    clearTimeout(host.timers.get('reset'));
    return;
  }
  host.notify('war-complete', { value: max });
  if (host.timers.has('show')) {
    clearTimeout(host.timers.get('show'));
    return;
  }
  if (host.loop || host.autoReset > 0)
    host.later('reset', Math.max(0, host.autoReset), () => {
      host.reset();
      if (host.loop) host.notify('war-loop', {});
    });
  else if (host.autoHide >= 0) {
    const visible = host.clock() - host.shownAt;
    host.later(
      'hide',
      Math.max(host.autoHide, host.minVisible - visible),
      () => host.toggleAttribute('data-hidden', true),
    );
  }
}
