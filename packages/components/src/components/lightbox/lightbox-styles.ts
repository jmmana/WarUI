import { css } from 'lit';

export const lightboxStyles = css`
  :host {
    display: contents;
    --_surface: var(
      --war-lightbox-surface,
      var(--war-color-surface, var(--_theme-surface))
    );
    --_text: var(
      --war-lightbox-text,
      var(--war-color-on-surface, var(--_theme-on-surface))
    );
    --_border: var(--war-color-border, var(--_theme-border));
    --_accent: var(
      --war-lightbox-accent,
      var(--war-color-primary, var(--_theme-primary))
    );
    --_radius: var(--war-lightbox-radius, var(--war-radius-md, 0.375rem));
    --_gap: var(--war-lightbox-gap, 0.5rem);
    --_ms: var(--war-lightbox-duration, 200ms);
  }
  dialog {
    padding: 0;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    inline-size: var(--war-lightbox-width, min(60rem, 94vw));
    block-size: var(--war-lightbox-height, min(44rem, 90vh));
    max-inline-size: 100vw;
    max-block-size: 100vh;
    overflow: hidden;
    font-size: calc(
      var(--war-font-size-md, 1rem) * var(--war-lightbox-font-scale, 1)
    );
    line-height: var(--war-lightbox-line-height, 1.4);
    font-variant-numeric: tabular-nums;
  }
  dialog:not([open]) {
    display: none;
  }
  dialog[data-mode='dock'] {
    position: fixed;
    inset: auto 1rem 1rem auto;
    margin: 0;
    inline-size: var(--war-lightbox-width, min(24rem, 92vw));
    block-size: var(--war-lightbox-height, min(20rem, 60vh));
  }
  dialog::backdrop {
    background: var(--war-lightbox-backdrop, var(--_text));
    opacity: var(--war-lightbox-backdrop-opacity, 0.75);
  }
  dialog[data-transition='fade'][open] {
    animation: fade var(--_ms) ease;
  }
  dialog[data-transition='zoom'][open] {
    animation: grow var(--_ms) ease;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes grow {
    from {
      opacity: 0;
      transform: translate(var(--from-x, 0), var(--from-y, 0))
        scale(var(--from-scale, 0.7));
    }
  }
  @keyframes slide {
    from {
      transform: translateX(var(--slide-from, 2rem));
      opacity: 0;
    }
  }
  .frame {
    position: relative;
    display: grid;
    grid-template-rows: auto 1fr auto;
    block-size: 100%;
    padding: var(--war-lightbox-padding, 0);
    box-sizing: border-box;
  }
  .ambient {
    position: absolute;
    inset: -2rem;
    background-size: cover;
    background-position: center;
    filter: blur(var(--war-lightbox-ambient-blur, 40px));
    opacity: 0.55;
    pointer-events: none;
  }
  .bar,
  .foot {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--_gap);
    padding: var(--_gap);
    z-index: 3;
  }
  .bar .spacer {
    flex: 1;
  }
  dialog[data-autohide] .bar {
    opacity: 0;
    transition: opacity var(--_ms);
  }
  dialog[data-autohide]:hover .bar,
  dialog[data-autohide] .bar:focus-within {
    opacity: 1;
  }
  .main {
    position: relative;
    display: flex;
    min-block-size: 0;
    min-inline-size: 0;
  }
  .stage {
    position: relative;
    flex: 1;
    display: grid;
    place-items: center;
    overflow: hidden;
    min-inline-size: 0;
    touch-action: none;
  }
  .slide {
    grid-area: 1 / 1;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
  }
  .slide[data-transition='fade'] {
    animation: fade var(--_ms) ease;
  }
  .slide[data-transition='slide'] {
    animation: slide var(--_ms) ease;
  }
  .view {
    position: relative;
    display: grid;
    place-items: center;
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: 100%;
    block-size: 100%;
    min-block-size: 0;
    transform-origin: center;
  }
  .view[data-animate] {
    transition: transform var(--_ms) var(--war-lightbox-easing, ease);
  }
  .media {
    max-inline-size: 100%;
    max-block-size: 100%;
    inline-size: 100%;
    block-size: 100%;
    object-fit: var(--war-lightbox-fit, contain);
    min-block-size: 0;
  }
  .zoomable .media {
    cursor: zoom-in;
  }
  audio.media {
    block-size: auto;
    inline-size: min(100%, 24rem);
  }
  iframe {
    border: 0;
    inline-size: min(100%, 48rem);
    max-block-size: 100%;
    aspect-ratio: var(--ratio, 16 / 9);
    background: var(--_surface);
  }
  .page,
  .html,
  .fallback {
    padding: 1rem;
    overflow: auto;
    max-block-size: 100%;
    box-sizing: border-box;
    white-space: pre-wrap;
  }
  .html {
    white-space: normal;
  }
  .panorama {
    inline-size: 100%;
    block-size: 100%;
    background-repeat: repeat-x;
    background-size: auto 100%;
    cursor: ew-resize;
  }
  .compare {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
  }
  .compare img {
    position: absolute;
    inset: 0;
  }
  .compare input {
    position: absolute;
    inset-inline: 1rem;
    inset-block-end: 0.5rem;
    inline-size: calc(100% - 2rem);
  }
  .pair {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--_gap);
    inline-size: 100%;
    block-size: 100%;
  }
  .hotspot {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
  }
  .nav {
    position: absolute;
    inset-block-start: 50%;
    transform: translateY(-50%);
    z-index: 2;
    font-size: 1.5em;
  }
  .previous {
    inset-inline-start: var(--_gap);
  }
  .next {
    inset-inline-end: var(--_gap);
  }
  .watermark {
    position: absolute;
    inset-block-end: 0.75rem;
    inset-inline-end: 0.75rem;
    opacity: var(--war-lightbox-watermark-opacity, 0.5);
    pointer-events: none;
    font-weight: 700;
  }
  .mark {
    position: absolute;
    inset-block-start: 0.5rem;
    inset-inline-start: 0.5rem;
    font-size: 1.5em;
    color: var(--_accent);
  }
  .minimap {
    position: absolute;
    inline-size: 7rem;
    aspect-ratio: 4 / 3;
    border: 1px solid var(--_border);
    background: var(--_surface);
    inset-block-end: 0.5rem;
    inset-inline-start: 0.5rem;
  }
  .minimap[data-position='top-end'] {
    inset: 0.5rem 0.5rem auto auto;
  }
  .minimap img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: contain;
  }
  .minimap span {
    position: absolute;
    border: 2px solid var(--_accent);
    box-sizing: border-box;
  }
  .thumbs {
    display: flex;
    gap: 0.35rem;
    overflow: auto;
    padding: 0.35rem;
    justify-content: safe center;
  }
  .thumbs[data-side] {
    flex-direction: column;
  }
  .thumbs button {
    padding: 0;
    flex: none;
    inline-size: var(--war-lightbox-thumb-size, 4rem);
    block-size: calc(var(--war-lightbox-thumb-size, 4rem) * 0.75);
    overflow: hidden;
  }
  .thumbs img {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
  }
  .thumbs button[aria-current='true'] {
    border: 3px solid var(--_accent);
  }
  .overview {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    gap: var(--_gap);
    overflow: auto;
    padding: var(--_gap);
    background: var(--_surface);
  }
  .panel,
  .help,
  .menu,
  .popup,
  .tip {
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.5rem 0.75rem;
  }
  .panel {
    inline-size: 15rem;
    overflow: auto;
    flex: none;
  }
  .help,
  .menu,
  .popup {
    position: absolute;
    z-index: 4;
    inset-block-start: 3rem;
    inset-inline-end: var(--_gap);
    display: grid;
    gap: 0.35rem;
  }
  .caption {
    inline-size: 100%;
    text-align: center;
    writing-mode: var(--war-lightbox-writing-mode, horizontal-tb);
  }
  .caption[data-position='overlay'] {
    position: absolute;
    inset-block-end: 100%;
    background: var(--_surface);
    padding: 0.25rem;
  }
  button,
  a.button,
  select {
    font: inherit;
    color: var(--_text);
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    min-block-size: var(--war-lightbox-control-size, 2.25rem);
    min-inline-size: var(--war-lightbox-control-size, 2.25rem);
    padding: 0.15rem 0.5rem;
    cursor: pointer;
    text-decoration: none;
    display: inline-grid;
    place-items: center;
  }
  button[aria-pressed='true'] {
    border: 2px solid var(--_accent);
  }
  progress {
    accent-color: var(--_accent);
  }
  .dot {
    min-inline-size: 0.8rem;
    min-block-size: 0.8rem;
    inline-size: 0.8rem;
    block-size: 0.8rem;
    padding: 0;
    border-radius: 50%;
  }
  .dot[aria-current='true'] {
    background: var(--_accent);
  }
  dialog[data-density='compact'] {
    --_gap: 0.2rem;
    --war-lightbox-control-size: 1.75rem;
  }
  dialog[data-density='spacious'] {
    --_gap: 1rem;
  }
  dialog[data-size='sm'] {
    font-size: var(--war-font-size-sm, 0.875rem);
    inline-size: min(32rem, 92vw);
    block-size: min(24rem, 80vh);
  }
  dialog[data-size='lg'] {
    inline-size: 98vw;
    block-size: 96vh;
  }
  dialog[data-expanded] {
    inline-size: 100vw;
    block-size: 100vh;
    border-radius: 0;
  }
  dialog[data-touch='large'] {
    --war-lightbox-control-size: 3.25rem;
  }
  dialog[data-touch='comfortable'] {
    --war-lightbox-control-size: 2.75rem;
  }
  dialog[data-theme='high-contrast'] {
    border: 3px solid var(--_text);
  }
  dialog[data-theme='high-contrast'] button {
    border: 2px solid var(--_text);
  }
  dialog[data-forced='active'] {
    border: 2px solid CanvasText;
    background: Canvas;
    color: CanvasText;
  }
  dialog[data-forced='active'] button {
    border-color: ButtonText;
    background: ButtonFace;
    color: ButtonText;
  }
  dialog[data-tier='compact'] .panel,
  dialog[data-tier='compact'] .thumbs {
    display: none;
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .sheet {
    display: none;
  }
  dialog[data-printing] .sheet {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
    gap: var(--_gap);
    position: absolute;
    inset: 3.5rem 0 0;
    overflow: auto;
    background: var(--_surface);
    z-index: 5;
    padding: var(--_gap);
  }
  .sheet img {
    inline-size: 100%;
  }
  dialog[data-motion='reduce'] *,
  dialog[data-motion='reduce'][open] {
    animation: none !important;
    transition: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    dialog:not([data-motion='full']) *,
    dialog:not([data-motion='full'])[open] {
      animation: none !important;
      transition: none !important;
    }
  }
  @media (max-width: 40rem) {
    dialog:not([data-mode='dock']) {
      inline-size: 100vw;
      block-size: 100vh;
    }
    .panel {
      position: absolute;
      inset-inline-end: 0;
      inset-block: 0;
      z-index: 2;
    }
  }
`;
