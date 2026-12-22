import { css } from 'lit';

/** The scroll area, the pages, their text layer and links. */
export const pagesStyles = css`
  .viewport {
    flex: 1;
    min-inline-size: 0;
    overflow: auto;
    overflow-anchor: none;
    overscroll-behavior: contain;
  }
  .viewport:focus-visible {
    outline-offset: -3px;
  }
  .sheet {
    position: relative;
    min-inline-size: 100%;
  }
  .page {
    position: absolute;
    overflow: hidden;
    color-scheme: light;
    background: var(--war-pdf-viewer-page-bg, Canvas);
    color: CanvasText;
    box-shadow: 0 1px 4px color-mix(in srgb, CanvasText 30%, transparent);
  }
  .page:not(.is-drawn)::after {
    content: '';
    position: absolute;
    inset: 40% auto auto calc(50% - 1rem);
    inline-size: 2rem;
    block-size: 2rem;
    border: 3px solid color-mix(in srgb, CanvasText 20%, transparent);
    border-block-start-color: GrayText;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  .content {
    position: absolute;
    left: 50%;
    top: 50%;
  }
  canvas {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  .text,
  .links {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .text {
    line-height: 1;
    font-family: sans-serif;
    forced-color-adjust: none;
  }
  .text span {
    position: absolute;
    color: transparent;
    white-space: pre;
    transform-origin: 0 0;
    cursor: text;
  }
  .text ::selection {
    background: color-mix(in srgb, Highlight 35%, transparent);
    color: transparent;
  }
  mark {
    color: transparent;
    border-radius: 2px;
    background: var(
      --war-pdf-viewer-highlight,
      color-mix(in srgb, Mark 45%, transparent)
    );
  }
  mark.is-current {
    background: var(
      --war-pdf-viewer-highlight-current,
      color-mix(
        in srgb,
        color-mix(in srgb, Mark 55%, var(--war-color-danger)) 60%,
        transparent
      )
    );
    outline: 2px solid var(--war-color-danger);
  }
  .links {
    pointer-events: none;
  }
  .links > * {
    position: absolute;
    padding: 0;
    border: 0;
    border-radius: 2px;
    background: transparent;
    cursor: pointer;
    pointer-events: auto;
  }
  .links > :hover {
    background: color-mix(in srgb, Highlight 15%, transparent);
  }
  .failed {
    display: grid;
    block-size: 100%;
    place-content: center;
    justify-items: center;
    padding: 1rem;
    text-align: center;
  }
  @media (prefers-reduced-motion: reduce) {
    .page::after {
      animation: none !important;
    }
  }
`;
