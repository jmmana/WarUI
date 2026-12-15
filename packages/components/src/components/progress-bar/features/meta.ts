/** Elapsed time, estimate, remaining items and change: PROG-A03-F05, PROG-A03-F06, PROG-A02-F08. */
import { html, nothing } from 'lit';
import type { WarProgressBar } from '../war-progress-bar.js';
import { progressDuration, progressEstimate } from '../progress-model.js';
import type { ProgressInternals } from './internals.js';

export function render(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  const items: string[] = [];
  const { max, now } = h.range;
  const { locale } = h.localize;
  if (host.showElapsed)
    items.push(
      h.text('progressBarElapsed', {
        time: progressDuration(h.clock() - h.startedAt, locale),
      }),
    );
  const estimate =
    host.showEta && now < max && host.status === 'active'
      ? progressEstimate(h.samples, max)
      : null;
  if (estimate) {
    const speed = h.number(estimate.speed, { maximumFractionDigits: 1 });
    items.push(
      h.text('progressBarRemaining', {
        time: progressDuration(estimate.remaining, locale),
      }),
      h.text('progressBarFinish', {
        time: new Intl.DateTimeFormat(locale, {
          timeStyle: 'short',
        }).format(h.clock() + estimate.remaining),
      }),
      h.text('progressBarSpeed', {
        speed: host.unit ? `${speed} ${host.unit}` : speed,
      }),
    );
  }
  if (host.remainingItems !== null)
    items.push(h.text('progressBarLeft', { count: host.remainingItems }));
  if (host.previous !== null) items.push(h.delta(now - host.previous));
  return items.length
    ? html`<div class="meta">
        ${items.map((item) => html`<span>${item}</span>`)}
      </div>`
    : nothing;
}
