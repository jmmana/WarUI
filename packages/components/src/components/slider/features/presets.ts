/**
 * Slider presets feature (SLID-A05-F02): preset selection button bar.
 *
 * Extracted from war-slider.ts so sliders without `presets` do not pay for
 * preset button rendering.
 */
import { html, type TemplateResult } from 'lit';
import type { WarSliderPreset } from '../slider-model.js';
import type { WarSlider } from '../war-slider.js';

interface HostInternals {
  effectivePresets: readonly WarSliderPreset[];
  internalRaw: number;
  isInteractionLocked: boolean;
  parseExternalInput(val: unknown): { raw: number } | null;
  applyPreset(index: number): boolean;
  getMessage(key: string): string;
  renderBidi(rawText: string, displayText?: string): TemplateResult | string;
  formatVisualText(text: string, opts?: { abbreviate?: boolean }): string;
}

/** Renders the preset quick-value buttons. */
export function render(host: WarSlider): TemplateResult {
  const self = host as unknown as HostInternals;
  const sortedPresets = self.effectivePresets;
  return html`<div
    class="presets"
    part="presets"
    role="group"
    aria-label=${self.getMessage('sliderPresets')}
  >
    ${sortedPresets.map((preset, index) => {
      const parsed = self.parseExternalInput(preset.value);
      const active =
        parsed !== null && Math.abs(parsed.raw - self.internalRaw) < 1e-6;
      return html`<button
        type="button"
        class="preset-btn"
        part="preset"
        title=${preset.description || preset.label}
        aria-label=${preset.label}
        aria-pressed=${active ? 'true' : 'false'}
        aria-posinset=${index + 1}
        aria-setsize=${sortedPresets.length}
        ?data-active=${active}
        ?disabled=${self.isInteractionLocked || Boolean(preset.disabled)}
        @click=${() => self.applyPreset(index)}
      >
        ${self.renderBidi(
          preset.label,
          self.formatVisualText(preset.label, { abbreviate: true }),
        )}
      </button>`;
    })}
  </div>`;
}

export { presetsStyles as styles } from '../slider-styles-presets.js';
