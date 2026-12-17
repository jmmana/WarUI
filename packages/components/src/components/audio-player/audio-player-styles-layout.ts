import { css } from 'lit';

export const audioPlayerLayoutStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    --war-audio-bg: var(--_surface);
    --war-audio-fg: var(--_text);
    --war-audio-border-color: var(--_border);
    --war-audio-radius: var(--_radius);
    --war-audio-accent: var(--_accent);
    --war-audio-wave-unplayed: var(--_border);
    --war-audio-wave-played: var(--war-audio-accent);
    --war-audio-wave-hover: var(--war-audio-accent);
    --war-audio-track-height: 0.375rem;
    --war-audio-control-size: 2.75rem;
    --war-audio-controls-gap: 0.5rem;
    --war-audio-focus-ring-color: var(--war-audio-accent);
    --war-audio-focus-ring-offset: 2px;
    --war-audio-ambient-opacity: 0.35;
    --war-audio-play-size: 3rem;
  }
  :host([hidden]) {
    display: none;
  }
  .root {
    position: relative;
    display: grid;
    gap: var(--war-audio-controls-gap);
    padding: 0.75rem;
    background: var(--war-audio-bg);
    color: var(--war-audio-fg);
    border-radius: var(--war-audio-radius);
    font-size: 1rem;
    overflow: hidden;
  }
  :host([surface='elevated']) .root {
    box-shadow: 0 1px 4px var(--war-audio-border-color);
  }
  :host([surface='outlined']) .root {
    border: 1px solid var(--war-audio-border-color);
  }
  :host([surface='glass']) .root {
    backdrop-filter: blur(8px);
    opacity: 0.92;
  }
  :host([surface='flat']) .root,
  :host([surface='transparent']) .root {
    box-shadow: none;
  }
  :host([surface='transparent']) .root {
    background: transparent;
  }
  :host([density='compact']) .root {
    padding: 0.375rem;
    --war-audio-controls-gap: 0.25rem;
  }
  :host([density='spacious']) .root {
    padding: 1.25rem;
    --war-audio-controls-gap: 0.875rem;
  }
  .skeleton {
    min-block-size: 5rem;
    background: var(--war-audio-border-color);
  }
  .head {
    display: flex;
    gap: 0.75rem;
    align-items: center;
  }
  .meta {
    display: grid;
    min-inline-size: 0;
  }
  .title {
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .title.marquee {
    animation: marquee 12s linear infinite;
  }
  @keyframes marquee {
    to {
      transform: translateX(-30%);
    }
  }
  .art {
    inline-size: 3.5rem;
    block-size: 3.5rem;
    object-fit: cover;
    display: grid;
    place-items: center;
    background: var(--war-audio-border-color);
  }
  .art[data-shape='rounded'] {
    border-radius: var(--war-audio-radius);
  }
  .art[data-shape='circle'] {
    border-radius: 50%;
  }
  .art.spin {
    animation: spin 8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  :host([data-reduced]) .spin,
  :host([data-reduced]) .marquee {
    animation: none;
  }
  .ambient {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    filter: blur(24px);
    opacity: var(--war-audio-ambient-opacity);
    z-index: 0;
  }
`;
