/**
 * Backdrop loading status overlay: spinner, skeleton, progress bar, steps,
 * ETA, amount, pending count, cancel and retry controls.
 * Roadmap IDs: BKDP-A03-F01, BKDP-A03-F02, BKDP-A03-F03, BKDP-A03-F04,
 * BKDP-A03-F05, BKDP-A03-F06, BKDP-A03-F07, BKDP-A03-F08.
 */
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { WarBackdrop } from '../war-backdrop.js';
import type { BackdropInternals } from './internals.js';

const internal = (host: WarBackdrop) => host as unknown as BackdropInternals;

export interface StatusCallbacks {
  t: (key: string, values?: Record<string, string | number>) => string;
  num: (value: number, percent?: boolean) => string;
  eta: () => string;
  quantity: () => string;
  pending: (count: number) => string;
  short: (label: string) => string;
  onCancel: () => void;
}

/** Parse the steps property (array or comma string) into trimmed labels. */
function parseSteps(host: WarBackdrop): string[] {
  return (
    Array.isArray(host.steps)
      ? [...(host.steps as readonly string[])]
      : typeof host.steps === 'string'
        ? host.steps.split(',')
        : []
  )
    .map((x) => String(x).trim())
    .filter(Boolean);
}

/** Render the skeleton placeholder lines. */
function renderSkeleton(host: WarBackdrop) {
  if (!host.skeleton) return nothing;
  const count = Math.min(Math.max(Math.floor(host.skeletonLines) || 3, 1), 8);
  return html`<div part="skeleton" aria-hidden="true">
    ${Array.from(
      { length: count },
      (_, i) =>
        html`<span
          class="line"
          style=${styleMap({ 'inline-size': `${100 - (i % 3) * 20}%` })}
        ></span>`,
    )}
  </div>`;
}

/** Render the success, error or spinner indicator. */
function renderOutcome(host: WarBackdrop, cb: StatusCallbacks) {
  const self = internal(host);
  if (self.succeeded) {
    return html`<slot name="success"
      ><span part="success" aria-hidden="true">&#10003;</span></slot
    >`;
  }
  if (self.failed) {
    return html`<slot name="error"
        ><span part="error"
          ><bdi>${host.errorMessage || cb.t('backdropError')}</bdi></span
        ></slot
      ><button part="retry" type="button" @click=${() => host.retry()}>
        ${host.retryLabel || cb.t('backdropRetry')}
      </button>`;
  }
  return host.loading
    ? html`<slot name="spinner"
        ><span part="spinner" aria-hidden="true"></span
      ></slot>`
    : nothing;
}

/** Render message, detail, ETA, amount and pending count parts. */
function renderDetails(host: WarBackdrop, cb: StatusCallbacks) {
  const self = internal(host);
  return html`${
    host.message && !self.failed && !self.succeeded
      ? html`<slot name="message"
          ><span part="message"><bdi>${host.message}</bdi></span></slot
        >`
      : nothing
  }
    ${
      host.detail && !self.failed
        ? html`<span part="detail"><bdi>${host.detail}</bdi></span>`
        : nothing
    }
    ${
      host.eta !== undefined && host.eta !== '' && !self.failed
        ? html`<span part="eta">${cb.eta()}</span>`
        : nothing
    }
    ${
      host.amount !== undefined && Number.isFinite(host.amount)
        ? html`<span part="amount">${cb.quantity()}</span>`
        : nothing
    }
    ${
      host.showCount && self.pendingCount > 0
        ? html`<span part="pending">${cb.pending(self.pendingCount)}</span>`
        : nothing
    }`;
}

/** Render the progress bar when a progress value is shown. */
function renderProgress(host: WarBackdrop, cb: StatusCallbacks) {
  const self = internal(host);
  const progress = self.shownProgress;
  if (progress === undefined || self.failed) return nothing;
  return html`<span
    part="progress"
    role="progressbar"
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow=${progress}
    ><span
      part="progress-fill"
      style=${styleMap({ 'inline-size': `${progress}%` })}
    ></span
    ><span class="value">${cb.num(progress, true)}</span></span
  >`;
}

/** Render the ordered steps list. */
function renderSteps(host: WarBackdrop, cb: StatusCallbacks, steps: string[]) {
  if (!steps.length) return nothing;
  const current = Math.min(
    Math.max(Math.floor(host.step) || 0, 0),
    steps.length - 1,
  );
  return html`<ol part="steps">
    ${steps.map(
      (label, i) =>
        html`<li
          aria-current=${i === current ? 'step' : nothing}
          data-done=${i < current ? '' : nothing}
          title=${cb.short(label) !== label ? label : nothing}
        >
          <bdi>${cb.short(label)}</bdi>
        </li>`,
    )}
  </ol>`;
}

/** Render the backdrop status block. */
export function render(host: WarBackdrop, cb: StatusCallbacks) {
  const self = internal(host);
  const steps = parseSteps(host);
  const showStatus =
    host.loading ||
    host.amount !== undefined ||
    (host.eta !== undefined && host.eta !== '') ||
    host.showCount ||
    !!host.message ||
    host.skeleton ||
    steps.length > 0 ||
    self.failed ||
    self.succeeded;
  if (!showStatus && !self.liveText) return nothing;
  return html`<div part="status" data-failed=${self.failed ? '' : nothing}>
    ${renderSkeleton(host)} ${renderOutcome(host, cb)}
    ${renderDetails(host, cb)} ${renderProgress(host, cb)}
    ${renderSteps(host, cb, steps)}
    ${
      self.canCancel && !self.failed && !self.succeeded
        ? html`<button part="cancel" type="button" @click=${cb.onCancel}>
            ${host.cancelLabel || cb.t('backdropCancel')}
          </button>`
        : nothing
    }
    <span part="live" class="sr" role="status" aria-live="polite"
      >${self.liveText}</span
    >
  </div>`;
}
