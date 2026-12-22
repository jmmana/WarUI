/** Caption and chapter tracks: loaded when the player has either. */
import { css, html, nothing, type TemplateResult } from 'lit';
import { getFeatureController } from '../../../base/features.js';
import type { VideoPlayerBase } from '../video-player-base.js';
import { CaptionsController } from '../captions-controller.js';

export const styles = css`
  .captions {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0.75rem;
    display: grid;
    justify-items: center;
    padding-inline: 1rem;
    text-align: center;
    pointer-events: none;
    transition: inset-block-end 0.2s ease;
  }
  .frame:not([data-idle]):has(.controls) .captions {
    inset-block-end: 5.25rem;
  }
  .captions span {
    max-inline-size: 40rem;
    padding: 0.125rem 0.5rem;
    border-radius: 0.25rem;
    background: var(--war-video-caption-bg, var(--war-color-on-surface));
    color: var(--war-video-caption-color, var(--war-color-surface));
    font-size: var(--war-video-caption-size, clamp(0.875rem, 3.5cqi, 1.5rem));
    line-height: 1.4;
    white-space: pre-line;
  }
  @media (prefers-reduced-motion: reduce) {
    .captions {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    .captions span {
      background: Canvas;
      color: CanvasText;
    }
  }
`;

/** Creates the track handling of one player. */
export function createController(host: VideoPlayerBase): CaptionsController {
  return new CaptionsController(host);
}

/** Renders the captions that show now. */
export function render(host: VideoPlayerBase): TemplateResult | typeof nothing {
  if (!host.captionText) return nothing;
  return html`<div class="captions" part="captions">
    <span lang=${host.captionLanguage || nothing}>${host.captionText}</span>
  </div>`;
}

/** Shows the captions of a language; an empty string hides them. */
export function setCaptionTrack(host: VideoPlayerBase, language: string): void {
  getFeatureController<CaptionsController>(host, 'captions')?.setLanguage(
    language,
  );
}

/** Turns the captions off, or back on with the last or first language. */
export function toggleCaptionTrack(host: VideoPlayerBase): void {
  getFeatureController<CaptionsController>(host, 'captions')?.toggleLanguage();
}
