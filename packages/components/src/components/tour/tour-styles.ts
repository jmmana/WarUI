import { css } from 'lit';

export const tourStyles = css`
  :host {
    display: contents;
  }
  .layer {
    position: fixed;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    overflow: visible;
    pointer-events: none;
    z-index: var(--war-tour-z-index, 1000);
  }
  svg {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
  }
  .dim {
    fill: var(--war-tour-overlay, var(--_text));
    opacity: var(--war-tour-overlay-opacity, 0.55);
    pointer-events: visiblePainted;
  }
  .animate .dim,
  .animate .card {
    transition:
      d var(--_ms) var(--_ease),
      inset-block-start var(--_ms) var(--_ease),
      inset-inline-start var(--_ms) var(--_ease);
  }
  .ring {
    fill: none;
    stroke: var(--_accent);
    stroke-width: 2;
  }
  .pulse {
    animation: pulse 1.4s ease-in-out infinite;
  }
  @keyframes pulse {
    50% {
      stroke-width: 7;
      opacity: 0.5;
    }
  }
  .connector {
    stroke: var(--_accent);
    stroke-width: var(--war-tour-connector-width, 2);
    stroke-dasharray: var(--war-tour-connector-dash, none);
  }
  .blocker {
    position: absolute;
    pointer-events: auto;
  }
  .card {
    pointer-events: auto;
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    inline-size: var(--war-tour-width, 20rem);
    max-inline-size: calc(100vw - 1rem);
    max-block-size: calc(100vh - 1rem);
    overflow: auto;
    padding: calc(var(--_gap) * 2);
    background: var(--_surface);
    color: var(--_text);
    border: 1px solid var(--_border);
    border-radius: var(--war-tour-radius, var(--_radius));
    box-shadow: var(--war-tour-shadow, 0 0.5rem 1.5rem rgb(0 0 0 / 25%));
    text-align: start;
  }
  .layer .card {
    position: absolute;
  }
  .card[data-type='banner'] {
    inline-size: calc(100% - 1rem);
  }
  .card.sheet {
    inline-size: 100%;
    max-inline-size: 100%;
    max-block-size: 60%;
    inset-inline-start: 0 !important;
    inset-block: auto 0 !important;
    padding-block-end: max(1rem, env(safe-area-inset-bottom));
  }
  .card[data-entrance='fade'] {
    animation: fade var(--_ms) var(--_ease);
  }
  .card[data-entrance='slide'] {
    animation: slide var(--_ms) var(--_ease);
  }
  .card[data-entrance='scale'] {
    animation: scale var(--_ms) var(--_ease);
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes slide {
    from {
      transform: translateY(1rem);
      opacity: 0;
    }
  }
  @keyframes scale {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
  }
  .arrow {
    position: absolute;
    inline-size: var(--war-tour-arrow-size, 0.8rem);
    block-size: var(--war-tour-arrow-size, 0.8rem);
    background: var(--_surface);
    border: 1px solid var(--_border);
    transform: rotate(45deg);
    pointer-events: none;
  }
  header,
  footer,
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
  }
  header h2 {
    flex: 1;
    font-size: 1.05em;
    margin: 0;
    min-inline-size: 8rem;
  }
  p,
  ul,
  ol {
    margin: 0;
  }
  img,
  video {
    max-inline-size: 100%;
    border-radius: var(--_radius);
  }
  .logo {
    block-size: 1.5rem;
  }
  .grow {
    flex: 1;
  }
  .primary {
    background: var(--_accent);
    color: var(--_surface);
    border-color: var(--_accent);
  }
  .dots {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .dot {
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
    border-radius: 50%;
    padding: 0;
  }
  .dot[aria-current='step'] {
    background: var(--_accent);
    color: var(--_surface);
  }
  progress {
    inline-size: 100%;
    accent-color: var(--_accent);
  }
  .timer {
    block-size: 0.25rem;
    background: var(--_accent);
    animation: shrink var(--_timer) linear forwards;
  }
  .timer[data-held] {
    animation-play-state: paused;
  }
  @keyframes shrink {
    to {
      inline-size: 0;
    }
  }
  .banner {
    border: 1px dashed var(--_accent);
    border-radius: var(--_radius);
    padding: var(--_gap);
  }
  .celebrate {
    animation: scale 400ms ease-out 2;
    font-weight: bold;
  }
  .panel {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    align-items: flex-start;
    pointer-events: auto;
  }
  .badge {
    border-radius: 1rem;
    padding-inline: 0.4em;
    background: var(--_accent);
    color: var(--_surface);
  }
  kbd {
    border: 1px solid var(--_border);
    border-radius: 0.25rem;
    padding-inline: 0.3em;
  }
  label {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
  }
  [role='alert'] {
    font-weight: bold;
  }
  @media (forced-colors: active) {
    .dim {
      fill: Canvas;
    }
    .ring,
    .connector {
      stroke: Highlight;
    }
    .card {
      border: 2px solid CanvasText;
    }
  }
`;
