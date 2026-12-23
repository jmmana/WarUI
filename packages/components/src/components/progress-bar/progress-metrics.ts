import { formatMessage, type MessageValues } from '@warlockcode/warui-core/i18n/catalog';
import { getProgressPercent as progressPercent } from './progress-percent.js';
import type { ProgressPart, ProgressZone } from './progress-model.js';
import { finite, list } from './progress-util.js';
import type { ProgressBarHost } from './progress-host.js';

/** Computes range for WarProgressBar. @exception default-path */
export function range(host: ProgressBarHost) {
  const steps = list<ProgressPart>(host.steps);
  if (steps.length) {
    const widths = steps.map((s) => Math.max(0, finite(s.value, 1)) || 1);
    const total = widths.reduce((sum, w) => sum + w, 0);
    const done = Math.min(
      steps.length,
      Math.max(0, Math.trunc(finite(host.currentStep, 0))),
    );
    const now = widths.slice(0, done).reduce((sum, w) => sum + w, 0);
    return { min: 0, max: total, now, ratio: now / total };
  }
  const a = finite(host.min, 0);
  const b = finite(host.max, 100);
  const min = Math.min(a, b);
  const max = Math.max(a, b) === min ? min + 1 : Math.max(a, b);
  const parts = list<ProgressPart>(host.segments);
  const raw = parts.length
    ? min + parts.reduce((sum, p) => sum + Math.max(0, finite(p.value, 0)), 0)
    : finite(
        host.throttle > 0 || host.monotonic ? host.shownValue : host.value,
        min,
      );
  const now = Math.min(max, Math.max(min, raw));
  return { min, max, now, ratio: (now - min) / (max - min) };
}

/** Executes ratioOf for WarProgressBar. */
export function ratioOf(host: ProgressBarHost, value: number): number {
  const { min, max } = host.range;
  return Math.min(1, Math.max(0, (finite(value, min) - min) / (max - min)));
}

/** Executes at for WarProgressBar. */
export function at(host: ProgressBarHost, value: number): string {
  return `${host.ratioOf(value) * 100}%`;
}

/** Computes state for WarProgressBar. @exception default-path */
export function state(host: ProgressBarHost): string {
  if (host.disabled) return 'disabled';
  if (host.status === 'success') return 'complete';
  if (host.status !== 'active') return host.status;
  if (host.indeterminate) return 'indeterminate';
  const { ratio } = host.range;
  if (ratio >= 1 && host.semantics !== 'meter') return 'complete';
  return ratio > 0 ? 'active' : 'idle';
}

/** Executes text for WarProgressBar. @exception default-path */
export function text(host: ProgressBarHost, key: string, values?: MessageValues): string {
  const own = host.messages?.[key];
  return own === undefined
    ? host.localize.message(key, values)
    : formatMessage(own, host.localize.locale, values);
}

/** Executes number for WarProgressBar. */
export function number(host: ProgressBarHost, value: number, options?: Intl.NumberFormatOptions): string {
  const { locale } = host.localize;
  try {
    return new Intl.NumberFormat(locale, {
      ...host.formatOptions,
      ...options,
    }).format(value);
  } catch {
    return new Intl.NumberFormat(locale).format(value);
  }
}

/** Executes percent for WarProgressBar. @exception default-path */
export function percent(host: ProgressBarHost, ratio: number): number {
  return progressPercent(ratio, host.percentPrecision, host.roundMode);
}

/** Computes failure for WarProgressBar. */
export function failure(host: ProgressBarHost): string {
  return host.errorMessage || host.text('progressBarError');
}

/** Computes display for WarProgressBar. @exception default-path */
export function display(host: ProgressBarHost): string {
  const { max, ratio } = host.range;
  const now = host.counted ?? host.range.now;
  if (host.formatter) return host.formatter(now, max, host.localize.locale);
  const unit = host.unit ? ` ${host.unit}` : '';
  if (host.valueFormat === 'value') return `${host.number(now)}${unit}`;
  if (host.valueFormat === 'fraction')
    return `${host.number(now)} / ${host.number(max)}${unit}`;
  const shown =
    host.counted === null
      ? host.percent(ratio)
      : host.percent(host.ratioOf(now));
  return host.text('progressBarValue', {
    percent: new Intl.NumberFormat(host.localize.locale).format(shown),
  });
}

/** Computes valueText for WarProgressBar. @exception default-path */
export function valueText(host: ProgressBarHost): string {
  if (!Number.isFinite(host.value)) return host.text('progressBarInvalid');
  if (host.status === 'error') return host.failure;
  if (host.status === 'paused') return host.text('progressBarPaused');
  if (host.status === 'cancelled') return host.text('progressBarCancelled');
  if (host.indeterminate) return host.text('progressBarUnknown');
  const parts: string[] = [];
  const steps = list<ProgressPart>(host.steps);
  if (steps.length) {
    const current = Math.min(
      steps.length,
      Math.max(0, Math.trunc(finite(host.currentStep, 0))),
    );
    parts.push(
      host.text('progressBarStep', { current, total: steps.length }),
    );
    const name = steps[current - 1]?.label;
    if (name) parts.push(name);
  } else parts.push(host.display);
  const percentOf = (value: number) => host.percent(host.ratioOf(value));
  if (host.buffer !== null)
    parts.push(
      host.text('progressBarBuffered', { percent: percentOf(host.buffer) }),
    );
  if (host.target !== null)
    parts.push(
      host.text('progressBarTarget', { value: host.number(host.target) }),
    );
  if (host.limit !== null) {
    parts.push(
      host.text('progressBarLimit', { value: host.number(host.limit) }),
    );
    if (host.range.now > host.limit)
      parts.push(host.text('progressBarOverLimit'));
  }
  if (host.rangeStart !== null && host.rangeEnd !== null)
    parts.push(
      host.text('progressBarRange', {
        from: host.number(host.rangeStart),
        to: host.number(host.rangeEnd),
      }),
    );
  if (host.previous !== null)
    parts.push(host.delta(host.range.now - host.previous));
  const zone = host.zone;
  if (zone?.label) parts.push(zone.label);
  return parts.join(', ');
}

/** Executes delta for WarProgressBar. */
export function delta(host: ProgressBarHost, change: number): string {
  return host.text('progressBarDelta', {
    delta: host.number(change, { signDisplay: 'exceptZero' }),
  });
}

/** Computes zone for WarProgressBar. @exception default-path */
export function zone(host: ProgressBarHost): ProgressZone | undefined {
  return list<ProgressZone>(host.zones)
    .filter((zone) => host.range.now >= zone.from)
    .sort((a, b) => b.from - a.from)[0];
}

/** Computes store for WarProgressBar. */
export function store(host: ProgressBarHost) {
  if (host.storage) return host.storage;
  try {
    return host.ownerDocument.defaultView?.localStorage;
  } catch {
    return undefined;
  }
}

/** Executes restore for WarProgressBar. @exception default-path */
export function restore(host: ProgressBarHost): void {
  if (!host.persistKey) return;
  try {
    const saved = host.store?.getItem(host.persistKey);
    if (saved != null && Number.isFinite(Number(saved)))
      host.value = Number(saved);
  } catch {
    // A blocked storage only loses the resume convenience.
  }
}

/** Executes later for WarProgressBar. */
export function later(host: ProgressBarHost, key: string, ms: number, run: () => void): void {
  clearTimeout(host.timers.get(key));
  host.timers.set(
    key,
    setTimeout(() => {
      host.timers.delete(key);
      run();
    }, ms),
  );
}

/** Executes tick for WarProgressBar. */
export function tick(host: ProgressBarHost): void {
  host.later('elapsed', 1000, () => {
    if (host.status === 'active' && host.state !== 'complete')
      host.requestUpdate();
    host.tick();
  });
}

/** Executes reveal for WarProgressBar. */
export function reveal(host: ProgressBarHost): void {
  if (host.state === 'complete') return;
  host.shownAt = host.clock();
  host.removeAttribute('data-hidden');
}

/** Handles visibility callback for WarProgressBar. */
export function visibility(host: ProgressBarHost): void {
  host.toggleAttribute(
    'data-document-hidden',
    host.pauseWhenHidden && host.ownerDocument.visibilityState === 'hidden',
  );
}
