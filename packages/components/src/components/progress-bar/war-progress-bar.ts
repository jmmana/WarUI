import { css, html, nothing, type PropertyValues } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

const finite = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

/**
 * Displays known or unknown progress of a task.
 * @tag war-progress-bar
 * @csspart track - The element with the progressbar role.
 * @csspart fill - The filled portion.
 * @csspart status - The visible failure message.
 * @cssprop --war-progress-bar-track - Track color.
 * @cssprop --war-progress-bar-fill - Fill color.
 * @cssprop --war-progress-bar-error-color - Fill and message color when failed.
 * @cssprop --war-progress-bar-track-size - Track thickness.
 */
export class WarProgressBar extends WarElement {
  static override properties = {
    value: { type: Number, reflect: true },
    min: { type: Number, reflect: true },
    max: { type: Number, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    status: { type: String, reflect: true },
    label: { type: String },
    errorMessage: { type: String, attribute: 'error-message' },
    announcement: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
      .track {
        position: relative;
        overflow: hidden;
        block-size: var(--war-progress-bar-track-size, var(--war-space-sm));
        border-radius: var(--war-radius-full);
        background: var(
          --war-progress-bar-track,
          var(--war-color-border-subtle)
        );
      }
      .fill {
        display: block;
        block-size: 100%;
        border-radius: inherit;
        background: var(--war-progress-bar-fill, var(--war-color-primary));
        transition: inline-size 180ms ease;
      }
      :host([status='error']) .fill {
        background: var(
          --war-progress-bar-error-color,
          var(--war-color-danger)
        );
      }
      .status {
        margin-block-start: var(--war-space-xs);
        color: var(--war-progress-bar-error-color, var(--war-color-danger));
      }
      .track[data-indeterminate] .fill {
        position: absolute;
        inset-block: 0;
        inline-size: 35%;
        animation: slide 1.4s ease-in-out infinite;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @keyframes slide {
        from {
          inset-inline-start: -35%;
        }
        to {
          inset-inline-start: 100%;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .fill {
          transition: none;
        }
        .track[data-indeterminate] .fill {
          inset-inline-start: 32.5%;
          animation: none;
        }
      }
    `,
  ];

  declare value: number;
  declare min: number;
  declare max: number;
  /** Shows activity without a known value. */
  declare indeterminate: boolean;
  declare status: 'active' | 'error';
  /** Accessible name of the progress bar. */
  declare label: string;
  /** Visible and announced failure text. */
  declare errorMessage: string;
  /** @internal */
  declare private announcement: string;

  private readonly localize = new LocalizeController(this);
  private milestone = -1;

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.indeterminate = false;
    this.status = 'active';
    this.label = '';
    this.errorMessage = '';
    this.announcement = '';
  }

  private get range() {
    const a = finite(this.min, 0);
    const b = finite(this.max, 100);
    const min = Math.min(a, b);
    const max = Math.max(a, b) === min ? min + 1 : Math.max(a, b);
    const now = Math.min(max, Math.max(min, finite(this.value, min)));
    return { min, max, now, ratio: (now - min) / (max - min) };
  }

  private get failure(): string {
    return this.errorMessage || this.localize.message('progressBarError');
  }

  private get valueText(): string {
    if (this.status === 'error') return this.failure;
    if (this.indeterminate) return this.localize.message('progressBarUnknown');
    return this.localize.message('progressBarValue', {
      percent: Math.floor(this.range.ratio * 100),
    });
  }

  override willUpdate(changed: PropertyValues): void {
    // Announce failures and each quarter reached, not every value change.
    const failed = this.status === 'error';
    const milestone = failed
      ? -2
      : this.indeterminate
        ? -1
        : Math.floor(this.range.ratio * 4);
    if (milestone === this.milestone && !changed.has('errorMessage')) return;
    const first = !this.hasUpdated;
    this.milestone = milestone;
    if (failed) this.announcement = this.failure;
    else if (first || milestone <= 0) this.announcement = '';
    else
      this.announcement =
        milestone === 4
          ? this.localize.message('progressBarComplete')
          : this.valueText;
  }

  override render() {
    const { min, max, now, ratio } = this.range;
    return html`
      <div
        class="track"
        part="track"
        role="progressbar"
        aria-label=${
          this.label ||
          this.getAttribute('aria-label') ||
          this.localize.message('progressBarLabel')
        }
        aria-valuemin=${min}
        aria-valuemax=${max}
        aria-valuenow=${this.indeterminate ? nothing : now}
        aria-valuetext=${this.valueText}
        ?data-indeterminate=${this.indeterminate}
      >
        <span
          class="fill"
          part="fill"
          style=${styleMap(
            this.indeterminate ? {} : { 'inline-size': `${ratio * 100}%` },
          )}
        ></span>
      </div>
      ${
        this.status === 'error'
          ? html`<div class="status" part="status">! ${this.failure}</div>`
          : nothing
      }
      <span class="sr-only" role="status" aria-atomic="true"
        >${this.announcement}</span
      >
    `;
  }
}

defineWarElement('progress-bar', WarProgressBar);
