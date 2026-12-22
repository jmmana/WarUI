import { css } from 'lit';

/** The frame, the video, the big play button and the status layers. */
export const videoPlayerStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    --_accent: var(--war-video-accent, var(--war-color-primary));
    --_surface: var(--war-video-controls-bg, var(--war-color-surface));
    --_text: var(--war-video-color, var(--war-color-on-surface));
    --_radius: var(--war-video-radius, 0.5rem);
  }
  :host([hidden]) {
    display: none;
  }
  .frame {
    position: relative;
    overflow: hidden;
    border: 1px solid var(--war-color-border);
    border-radius: var(--_radius);
    background: var(--war-video-bg, var(--_surface));
    color: var(--_text);
    aspect-ratio: var(--war-video-aspect-ratio, 16 / 9);
  }
  .frame:fullscreen,
  :host(:fullscreen) .frame {
    block-size: 100%;
    aspect-ratio: auto;
    border: 0;
    border-radius: 0;
  }
  :host(:fullscreen) {
    background: var(--_surface);
  }
  video {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    object-fit: var(--war-video-object-fit, contain);
  }
  [hidden] {
    display: none !important;
  }
  .center {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 0.5rem;
    padding: 1rem;
    text-align: center;
    pointer-events: none;
  }
  .center > * {
    pointer-events: auto;
  }
  button {
    font: inherit;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }
  .big,
  .pill {
    border: 1px solid var(--war-color-border);
    background: var(--_surface);
    box-shadow: 0 2px 8px var(--war-color-border);
  }
  .big {
    inline-size: 4rem;
    block-size: 4rem;
    border-radius: 50%;
    display: grid;
    place-items: center;
    color: var(--_accent);
  }
  .pill {
    min-block-size: 2.75rem;
    padding-inline: 1rem;
    border-radius: 999px;
  }
  svg {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: currentColor;
  }
  .big svg {
    inline-size: 2rem;
    block-size: 2rem;
  }
  .panel {
    max-inline-size: 24rem;
    padding: 0.75rem 1rem;
    border-radius: var(--_radius);
    background: var(--_surface);
  }
  .panel p {
    margin-block: 0 0.5rem;
  }
  .spinner {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    border: 0.25rem solid var(--war-color-border);
    border-block-start-color: var(--_accent);
    border-radius: 50%;
    animation: war-video-spin 0.9s linear infinite;
    pointer-events: none;
  }
  @keyframes war-video-spin {
    to {
      transform: rotate(360deg);
    }
  }
  .unmute {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .big,
    .pill,
    .panel {
      border: 1px solid ButtonText;
    }
  }
`;
