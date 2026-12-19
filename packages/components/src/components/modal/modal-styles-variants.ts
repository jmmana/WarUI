import { css } from 'lit';

/** Styles (variants) for WarModal. */
export const MODAL_VARIANTS_STYLES = css`
  .icon {
    font-size: var(--war-font-size-lg);
  }
  dialog[data-severity] {
    border-block-start: 4px solid
      var(--war-modal-severity, var(--war-color-primary));
  }
  dialog[data-severity='warning'] {
    --war-modal-severity: var(--war-color-warning, var(--war-color-primary));
  }
  dialog[data-severity='danger'] {
    --war-modal-severity: var(--war-color-danger, var(--war-color-primary));
  }
  dialog[data-severity='success'] {
    --war-modal-severity: var(--war-color-success, var(--war-color-primary));
  }
  .hero {
    height: var(--war-modal-hero-height, auto);
    overflow: hidden;
    flex-shrink: 0;
  }
  .hero ::slotted(*) {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    scroll-padding: var(--war-space-md);
  }
  dialog[data-scroll-sticky='false'] .panel {
    overflow: auto;
  }
  dialog[data-scroll-sticky='false'] .body {
    flex: none;
    overflow: visible;
  }
  dialog[data-dividers] header {
    border-bottom: 1px solid var(--war-color-border);
  }
  .body[data-scrolled] {
    box-shadow: inset 0 6px 6px -6px var(--war-color-border);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-sm);
    align-items: center;
    justify-content: flex-end;
    border-top: 1px solid var(--war-color-border);
  }
  footer[data-layout='start'] {
    justify-content: flex-start;
  }
  footer[data-layout='between'] {
    justify-content: space-between;
  }
  footer[data-layout='stacked'] {
    flex-direction: column;
    align-items: stretch;
  }
  footer[hidden],
  [hidden] {
    display: none !important;
  }
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    background: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
  }
  .errors,
  .failure,
  .cue {
    border: 1px solid var(--war-color-danger, var(--war-color-border));
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-sm);
    margin-block-end: var(--war-space-sm);
  }
  iframe {
    width: 100%;
    height: var(--war-modal-frame-height, 20rem);
    border: 0;
  }
  .media {
    margin: 0;
    text-align: center;
    overflow: auto;
  }
  .media img,
  .media video {
    max-width: 100%;
    transform: scale(var(--_zoom, 1));
    transform-origin: top center;
  }
  progress {
    width: 100%;
  }
  .resize {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    cursor: nwse-resize;
    touch-action: none;
    border: 0;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  dialog[data-minimized] {
    --war-modal-width: 18rem;
    height: auto;
    margin: auto auto var(--_gap) var(--_gap);
  }
  dialog[data-minimized] :is(.hero, .body, footer, .resize) {
    display: none;
  }
  dialog[data-density='compact'] {
    --war-modal-padding: var(--war-space-sm);
    --war-modal-target: 1.75rem;
  }
  dialog[data-density='comfortable'] {
    --war-modal-padding: calc(var(--war-space-md) * 1.5);
    --war-modal-target: 2.75rem;
  }
  dialog[data-compact] {
    --war-modal-padding: var(--war-space-sm);
  }
  dialog[data-compact] footer {
    flex-direction: column;
    align-items: stretch;
  }
  @media (pointer: coarse) {
    dialog {
      --war-modal-target: 2.75rem;
    }
  }
  :host([theme='high-contrast']) dialog {
    background: Canvas;
    color: CanvasText;
    border: 3px solid CanvasText;
  }
  :host([theme='high-contrast']) :is(p, .hint) {
    color: CanvasText;
  }
  @media (forced-colors: active) {
    dialog,
    button,
    .badge {
      border: 2px solid CanvasText;
    }
    button[data-default] {
      outline: 2px solid Highlight;
    }
  }
  dialog[open][data-transition='fade'] {
    animation: war-modal-fade var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='zoom'] {
    animation: war-modal-zoom var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='slide'] {
    animation: war-modal-slide var(--_duration)
      var(--war-modal-easing, ease-out);
  }
  dialog[data-attention='shake'] {
    animation: war-modal-shake 300ms 2;
  }
  dialog[data-attention='pulse'] {
    animation: war-modal-zoom 300ms 2 alternate;
  }
  dialog[data-attention='outline'] {
    outline: 4px solid var(--war-color-focus-ring);
  }
  @keyframes war-modal-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-modal-zoom {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
  }
  @keyframes war-modal-slide {
    from {
      opacity: 0;
      transform: translateY(2rem);
    }
  }
  @keyframes war-modal-shake {
    25% {
      transform: translateX(-0.5rem);
    }
    75% {
      transform: translateX(0.5rem);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog:not([data-motion='full']) {
      animation: none !important;
    }
  }
  dialog[data-motion='reduce'] {
    animation: none !important;
  }
  @media (max-width: 40rem) {
    dialog[data-responsive] {
      width: 100vw;
      max-width: 100vw;
      margin-block-end: 0;
      border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
    }
    dialog[data-responsive] footer {
      flex-direction: column;
      align-items: stretch;
    }
  }
`;
