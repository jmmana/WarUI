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
  speedPaused: boolean;
  internalRaw: number;
  motion: string;
  reducedMotion: boolean;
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
  message(key: string): string;
}

export function renderSpeed(
  host: WarSlider,
  accessibleName: string,
): { node: TemplateResult; speedDur: string } {
  const self = host as unknown as HostInternals;
  const sCfg = self.effectiveSpeedConfig;
  const currentSpeed = self.speedPaused ? 0 : self.internalRaw;
  const isPaused = self.speedPaused || currentSpeed <= 0;
  const isReduced =
    self.motion === 'reduce' ||
    (self.motion !== 'full' && sCfg.respectReducedMotion && self.reducedMotion);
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
    ${sCfg.presets.map((p) => {
      const active = !isPaused && Math.abs(p.value - self.internalRaw) < 1e-6;
      return html`<button
        type="button"
        class="speed-btn"
        part="speed-preset"
        aria-pressed=${active ? 'true' : 'false'}
        ?data-active=${active}
        ?disabled=${self.isInteractionLocked}
        @click=${() => {
          self.speedPaused = false;
          self.applyRawChange(p.value, {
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
    })}
    ${
      sCfg.allowPause
        ? html`<button
            type="button"
            class="action-btn"
            part="speed-pause"
            aria-pressed=${isPaused ? 'true' : 'false'}
            ?disabled=${self.isInteractionLocked}
            @click=${() => self.togglePause()}
          >
            ${
              isPaused
                ? self.message('sliderSpeedResume')
                : self.message('sliderSpeedPause')
            }
          </button>`
        : nothing
    }
    <button
      type="button"
      class="action-btn"
      part="speed-reset"
      ?disabled=${self.isInteractionLocked}
      @click=${() => self.resetSpeed()}
    >
      ${self.message('sliderResetButton')}
    </button>
    <span
      class="speed-preview"
      part="speed-preview"
      ?data-paused=${isPaused}
      ?data-reduced-motion=${isReduced}
    >
      <span class="speed-dot" aria-hidden="true"></span>
      <span
        >${
          isReduced
            ? self.message('sliderReducedMotion')
            : formatSpeedValue(currentSpeed, self.message('sliderSpeedPaused'))
        }</span
      >
    </span>
  </div>`;

  return { node, speedDur };
}
