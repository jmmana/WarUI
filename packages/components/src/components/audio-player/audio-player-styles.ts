import { css } from 'lit';

export const audioPlayerStyles = css`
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
  .timeline {
    position: relative;
    direction: ltr;
  }
  :host([mirror-timeline]) .timeline {
    direction: inherit;
  }
  .wave {
    inline-size: 100%;
    block-size: 2.5rem;
    display: block;
  }
  .wave rect {
    fill: var(--war-audio-wave-unplayed);
  }
  .wave rect.played {
    fill: var(--war-audio-wave-played);
  }
  .track {
    position: relative;
    block-size: var(--war-audio-track-height);
    background: var(--war-audio-border-color);
    border-radius: 999px;
    margin-block: 0.5rem;
    cursor: pointer;
  }
  .track:focus-visible,
  button:focus-visible,
  select:focus-visible,
  input:focus-visible {
    outline: 3px solid var(--war-audio-focus-ring-color);
    outline-offset: var(--war-audio-focus-ring-offset);
  }
  .buffer,
  .fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    border-radius: inherit;
  }
  .buffer {
    inline-size: var(--_buffered, 0%);
    background: var(--war-audio-wave-unplayed);
  }
  .fill {
    inline-size: var(--_progress, 0%);
    background: var(--war-audio-accent);
  }
  .thumb {
    position: absolute;
    inset-inline-start: var(--_progress, 0%);
    inset-block-start: 50%;
    inline-size: 0.875rem;
    block-size: 0.875rem;
    transform: translate(-50%, -50%);
    background: var(--war-audio-accent);
    border-radius: 50%;
  }
  :host([thumb-shape='pill']) .thumb {
    border-radius: 999px;
    inline-size: 1.25rem;
  }
  :host([thumb-shape='bar']) .thumb {
    border-radius: 1px;
    inline-size: 0.25rem;
    block-size: 1.25rem;
  }
  :host([thumb-shape='none']) .thumb,
  :host([show-thumb-on-hover]) .thumb {
    opacity: 0;
  }
  :host([show-thumb-on-hover]) .track:hover .thumb {
    opacity: 1;
  }
  .tick {
    position: absolute;
    inset-block: -2px;
    inline-size: 2px;
    background: var(--war-audio-fg);
  }
  .pin {
    position: absolute;
    inline-size: 0.75rem;
    block-size: 0.75rem;
    border-radius: 50%;
    border: 0;
    background: var(--war-audio-accent);
  }
  .hover-time {
    position: absolute;
    inset-block-start: -1.5rem;
    font-size: 0.75rem;
  }
  .spinner {
    position: absolute;
    inset-inline-end: 0;
    inset-block-start: 0;
    inline-size: 1rem;
    block-size: 1rem;
    border: 2px solid var(--war-audio-border-color);
    border-block-start-color: var(--war-audio-accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }
  .row,
  .controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-audio-controls-gap);
  }
  .btn,
  .time,
  select {
    min-inline-size: var(--war-audio-control-size);
    min-block-size: var(--war-audio-control-size);
    background: transparent;
    color: inherit;
    border: 1px solid transparent;
    border-radius: var(--war-audio-radius);
    font: inherit;
    cursor: pointer;
  }
  .btn.primary {
    inline-size: var(--war-audio-play-size);
    block-size: var(--war-audio-play-size);
    border-radius: 50%;
    background: var(--war-audio-accent);
    color: var(--war-color-on-primary, var(--war-audio-bg));
  }
  :host([play-button-style='solid-rounded']) .btn.primary {
    border-radius: var(--war-audio-radius);
  }
  :host([play-button-style='soft']) .btn.primary,
  :host([play-button-style='ghost']) .btn.primary {
    background: transparent;
    color: var(--war-audio-accent);
  }
  .volume {
    inline-size: 6rem;
    accent-color: var(--war-audio-accent);
  }
  .captions {
    text-align: center;
  }
  .transcript,
  .queue {
    max-block-size: 12rem;
    overflow: auto;
  }
  li[data-active='true'] {
    font-weight: 700;
    border-inline-start: 3px solid var(--war-audio-accent);
  }
  li[data-hit='true'] {
    text-decoration: underline;
  }
  .word.on {
    background: var(--war-audio-accent);
    color: var(--war-audio-bg);
  }
  .meter.clip {
    color: var(--war-color-danger, var(--war-audio-accent));
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .v-compact .meta,
  .v-minimal .meta,
  .v-minimal .art {
    display: none;
  }
  .v-card {
    justify-items: center;
    text-align: center;
  }
  :host([variant='floating']) {
    position: fixed;
    inset-inline: 0.5rem;
    inset-block-end: 0.5rem;
    z-index: 10;
  }
  :host([voice-note]) .root {
    border-radius: 1rem 1rem 1rem 0.25rem;
  }
  :host(:lang(ar)),
  :host(:lang(he)) {
    line-height: 1.7;
  }
  :host(:lang(ja)),
  :host(:lang(zh)),
  :host(:lang(ko)) {
    line-height: 1.8;
    word-break: keep-all;
    overflow-wrap: anywhere;
  }
  @container (max-width: 360px) {
    .volume,
    .speed,
    .head .badge {
      display: none;
    }
    .root {
      padding: 0.5rem;
    }
  }
  @media (max-width: 320px) {
    .controls {
      justify-content: center;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner,
    .spin,
    .marquee {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    .wave rect {
      fill: CanvasText;
    }
    .wave rect.played {
      fill: Highlight;
    }
    .fill,
    .thumb {
      background: Highlight;
      forced-color-adjust: none;
    }
    .track {
      border: 1px solid CanvasText;
    }
  }
  @media print {
    :host([print-mode='hide']) {
      display: none;
    }
    :host([print-mode='summary-card']) .controls,
    :host([print-mode='summary-card']) .timeline {
      display: none;
    }
  }
`;
