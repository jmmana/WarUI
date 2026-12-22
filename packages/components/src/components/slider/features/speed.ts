import { getSliderHost } from '../slider-host.js';
import { applyRawChange } from '../slider-change.js';
/**
 * Slider speed controls feature (SLID-A06-F12): speed preset buttons,
 * pause/resume toggle, reset button, and animated speed preview indicator.
 *
 * Extracted from war-slider.ts so sliders without `speed` do not pay for
 * speed control rendering.
 */
import { html, nothing, type TemplateResult } from 'lit';
import { formatSpeedValue } from '../slider-model.js';
import type { WarSlider } from '../war-slider.js';

interface SpeedPreset {
  label: string;
  value: number;
}

interface SpeedConfig {
  presets: readonly SpeedPreset[];
  allowPause: boolean;
  respectReducedMotion: boolean;
}

interface HostInternals {
  effectiveSpeedConfig: SpeedConfig;
  isSpeedPaused: boolean;
  internalRaw: number;
  motion: string;
  isReducedMotion: boolean;
  isInteractionLocked: boolean;
  applyRawChange(
    raw: number,
    options: {
      programmatic: boolean;
      source: 'user';
      cause: 'preset';
      emitInput: boolean;
      emitChange: boolean;
    },
  ): void;
  togglePause(): boolean;
  resetSpeed(): boolean;
  getMessage(key: string): string;
}

/** Renders one speed preset button. */
function renderSpeedPreset(self: HostInternals, p: SpeedPreset, isPaused: boolean): TemplateResult {
  const active = !isPaused && Math.abs(p.value - self.internalRaw) < 1e-6;
  return html`<button
    type="button"
    class="speed-btn"
    part="speed-preset"
    aria-pressed=${active ? 'true' : 'false'}
    ?data-active=${active}
    ?disabled=${self.isInteractionLocked}
    @click=${() => {
      self.isSpeedPaused = false;
      applyRawChange(getSliderHost(self), p.value, {
        programmatic: false,
        source: 'user',
        cause: 'preset',
        emitInput: true,
        emitChange: true,
      });
    }}
  >
    ${p.label}
  </button>`;
}

/** Renders the pause and resume toggle. */
function renderSpeedPause(self: HostInternals, isPaused: boolean): TemplateResult {
return html`<button
    type="button"
    class="action-btn"
    part="speed-pause"
    aria-pressed=${isPaused ? 'true' : 'false'}
    ?disabled=${self.isInteractionLocked}
    @click=${() => self.togglePause()}
  >
    ${
      isPaused
        ? self.getMessage('sliderSpeedResume')
        : self.getMessage('sliderSpeedPause')
    }
  </button>`;
}

/** Renders the animated speed preview. */
function renderSpeedPreview(self: HostInternals, isPaused: boolean, isReduced: boolean, currentSpeed: number): TemplateResult {
  return html`<span
  class="speed-preview"
  part="speed-preview"
  ?data-paused=${isPaused}
  ?data-reduced-motion=${isReduced}
>
  <span class="speed-dot" aria-hidden="true"></span>
  <span
    >${
      isReduced
        ? self.getMessage('sliderReducedMotion')
        : formatSpeedValue(currentSpeed, self.getMessage('sliderSpeedPaused'))
    }</span
  >
</span>`;
}

/** Renders the speed preset, pause and reset controls. */
export function renderSpeed(
  host: WarSlider,
  accessibleName: string,
): { node: TemplateResult; speedDur: string } {
  const self = host as unknown as HostInternals;
  const sCfg = self.effectiveSpeedConfig;
  const currentSpeed = self.isSpeedPaused ? 0 : self.internalRaw;
  const isPaused = self.isSpeedPaused || currentSpeed <= 0;
  const isReduced =
    self.motion === 'reduce' ||
    (self.motion !== 'full' && sCfg.respectReducedMotion && self.isReducedMotion);
  const speedDur =
    !isPaused && currentSpeed > 0
      ? `${Math.max(0.15, 1 / currentSpeed).toFixed(2)}s`
      : '1s';

  const node = html`<div
    class="speed-controls"
    part="speed-presets"
    role="group"
    aria-label=${accessibleName}
  >
    ${sCfg.presets.map((p) => renderSpeedPreset(self, p, isPaused))}
    ${sCfg.allowPause ? renderSpeedPause(self, isPaused) : nothing}
    <button
      type="button"
      class="action-btn"
      part="speed-reset"
      ?disabled=${self.isInteractionLocked}
      @click=${() => self.resetSpeed()}
    >
      ${self.getMessage('sliderResetButton')}
    </button>
    ${renderSpeedPreview(self, isPaused, isReduced, currentSpeed)}
  </div>`;

  return { node, speedDur };
}
