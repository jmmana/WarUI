import { getSliderHost } from '../slider-host.js';
import { handleSelectRatingStop } from '../slider-modes.js';
/**
 * Slider rating stops feature (SLID-A06-F11): interactive rating buttons and
 * clear button for neutral-start ratings.
 *
 * Extracted from war-slider.ts so non-rating sliders do not pay for rating UI.
 */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarSlider } from '../war-slider.js';

interface RatingStop {
  value: number;
  label: string;
  emoji?: string;
}

interface HostInternals {
  normalizedRatingStops: readonly RatingStop[];
  isNeutralUntouched: boolean;
  internalRaw: number;
  isInteractionLocked: boolean;
  neutralStart: boolean;
  setRatingStop(value: number): void;
  clearRating(): void;
  getMessage(key: string): string;
}

/** Renders the rating stop buttons. */
export function renderRating(
  host: WarSlider,
  accessibleName: string,
): TemplateResult {
  const self = host as unknown as HostInternals;
  const rStops = self.normalizedRatingStops;
  return html`<div
    class="rating-stops"
    part="rating-stops"
    role="group"
    aria-label=${accessibleName}
  >
    ${rStops.map((stop, idx) => {
      const active =
        !self.isNeutralUntouched &&
        Math.abs(stop.value - self.internalRaw) < 1e-6;
      return html`<button
        type="button"
        class="rating-stop"
        part="rating-stop"
        aria-pressed=${active ? 'true' : 'false'}
        aria-posinset=${idx + 1}
        aria-setsize=${rStops.length}
        ?data-active=${active}
        ?disabled=${self.isInteractionLocked}
        @click=${() => handleSelectRatingStop(getSliderHost(self), stop.value)}
      >
        ${
          stop.emoji
            ? html`<span aria-hidden="true">${stop.emoji} </span>`
            : nothing
        }
        <span>${stop.label}</span>
      </button>`;
    })}
    ${
      self.neutralStart && !self.isNeutralUntouched
        ? html`<button
            type="button"
            class="action-btn"
            part="rating-clear"
            ?disabled=${self.isInteractionLocked}
            @click=${() => self.clearRating()}
          >
            ${self.getMessage('sliderRatingClear')}
          </button>`
        : nothing
    }
  </div>`;
}
