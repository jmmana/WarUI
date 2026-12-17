import { css } from 'lit';

/** Second block of the lightboxStyles styles. */
export const lightboxStylesMore = css`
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
