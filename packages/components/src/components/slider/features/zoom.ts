import { getSliderHost } from '../slider-host.js';
import { resolveDefaultRaw } from '../slider-value.js';
/**
 * Slider zoom controls feature (SLID-A06-F05): fit-to-view and reset-zoom
 * action buttons.
 *
 * Extracted from war-slider.ts so non-zoom sliders do not pay for zoom UI.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { resolveZoomConfig } from '../slider-model.js';
import type { WarSlider } from '../war-slider.js';

interface HostInternals {
  zoom: WarSlider['zoom'];
  isInteractionLocked: boolean;
  resolveDefaultRaw(): number;
  fitZoom(): boolean;
  resetZoom(): boolean;
  getMessage(key: string): string;
}

/** Renders the zoom fit and reset buttons. */
export function renderZoom(
  host: WarSlider,
  min: number,
  max: number,
): TemplateResult {
  const self = host as unknown as HostInternals;
  const zCfg = resolveZoomConfig(self.zoom, min, max, resolveDefaultRaw(getSliderHost(self)));
  return html`<div class="zoom-controls" part="zoom-controls">
    ${
      zCfg.showFit
        ? html`<button
            type="button"
            class="action-btn"
            part="zoom-fit"
            ?disabled=${self.isInteractionLocked}
            @click=${() => self.fitZoom()}
          >
            ${self.getMessage('sliderZoomFit')}
          </button>`
        : nothing
    }
    ${
      zCfg.showReset
        ? html`<button
            type="button"
            class="action-btn"
            part="zoom-reset"
            ?disabled=${self.isInteractionLocked}
            @click=${() => self.resetZoom()}
          >
            ${self.getMessage('sliderZoomReset')}
          </button>`
        : nothing
    }
  </div>`;
}
