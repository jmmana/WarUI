/**
 * Backdrop guided tour popover and step controls.
 * Roadmap IDs: BKDP-A05-F08, BKDP-A05-F09.
 */
import { html, nothing } from 'lit';
import type { WarBackdrop } from '../war-backdrop.js';

export interface TourCallbacks {
  t: (key: string, values?: Record<string, string | number>) => string;
  num: (value: number, percent?: boolean) => string;
}

export function render(host: WarBackdrop, cb: TourCallbacks) {
  const steps = host.tour ?? [];
  if (!steps.length || !host.visible) return nothing;
  const at = Math.min(Math.max(host.tourStep, 0), steps.length - 1);
  const step = steps[at]!;
  const last = at === steps.length - 1;
  return html`<div part="tour" role="dialog" aria-live="polite">
    ${step.title ? html`<strong part="tour-title">${step.title}</strong>` : nothing}
    ${step.text ? html`<span part="tour-text">${step.text}</span>` : nothing}
    <span part="tour-count"
      >${cb.t('backdropTourStep', { step: cb.num(at + 1), total: cb.num(steps.length) })}</span
    >
    <span part="tour-actions">
      ${
        at > 0
          ? html`<button
              part="tour-back"
              type="button"
              @click=${() => host.prevStep()}
            >
              ${cb.t('backdropTourBack')}
            </button>`
          : nothing
      }
      <button
        part="tour-next"
        type="button"
        @click=${() => (last ? void host.endTour() : host.nextStep())}
      >
        ${cb.t(last ? 'backdropTourDone' : 'backdropTourNext')}
      </button>
    </span>
  </div>`;
}
