import { css } from 'lit';

export const viewerStyles = css`
  :host {
    display: block;
    min-height: 12rem;
    position: relative;
  }
  .viewer {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: inherit;
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs, 0.5rem);
    padding: var(--war-space-xs, 0.5rem);
    border-bottom: var(--war-border-width, 1px) solid var(--war-color-border);
  }
  .title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }
  button {
    font: inherit;
    padding: 0.25rem 0.75rem;
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
    cursor: pointer;
  }
  .pages {
    flex: 1;
    overflow: auto;
    padding: var(--war-space-xs, 0.5rem);
  }
  .page-frame {
    position: relative;
    margin: 0 auto var(--war-space-xs, 0.5rem);
    max-width: 100%;
  }
  .page-frame[data-background='paper'] {
    background: var(--war-color-paper, Canvas);
  }
  .page-frame[data-background='custom'] {
    background: var(--war-page-background);
  }
  .page-frame[data-border='on'] {
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    box-sizing: content-box;
  }
  @media (forced-colors: active) {
    .page-frame[data-background] {
      background: Canvas;
      border-color: CanvasText;
    }
  }
  .page-frame[data-sized='true'] {
    width: var(--war-page-width);
    height: var(--war-page-height);
  }
  .page-frame[data-sized='true'] > .layer-canvas {
    position: absolute;
    inset: 0;
  }
  .page-frame[data-smoothing='off'] img {
    image-rendering: pixelated;
  }
  @media (prefers-reduced-motion: no-preference) {
    .layer-canvas .fade-in {
      animation: war-viewer-fade 150ms ease-out;
    }
  }
  @keyframes war-viewer-fade {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
  .tiles {
    position: absolute;
    inset: 0;
  }
  .tiles .tile {
    position: absolute;
    display: block;
  }
  .page-frame[data-tiles='grid'] .tile {
    outline: 1px dashed var(--war-color-primary, currentColor);
    outline-offset: -1px;
  }
  .layer-canvas canvas:not(.tile) {
    display: block;
    width: 100%;
    height: 100%;
  }
  .layer-text,
  .layer-annotations,
  .layer-forms {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }
  .layer-text span,
  .layer-annotations .annotation,
  .layer-forms input {
    position: absolute;
    box-sizing: border-box;
  }
  .layer-text span {
    white-space: pre;
    color: transparent;
    line-height: 1;
  }
  .layer-text span::selection {
    background: var(--war-color-selection, Highlight);
    color: var(--war-color-on-selection, HighlightText);
  }
  .page {
    margin: 0 auto var(--war-space-xs, 0.5rem);
    max-width: 100%;
  }
  .page-text[data-wrap='off'] {
    white-space: pre;
  }
  .page-text[data-tab-size='2'] {
    tab-size: 2;
  }
  .page-text[data-tab-size='4'] {
    tab-size: 4;
  }
  .page-text[data-tab-size='8'] {
    tab-size: 8;
  }
  .line-no {
    opacity: 0.6;
    user-select: none;
  }
  .page[data-animation='paused'] img {
    display: none;
  }
  .page:not([data-animation='paused']) canvas.freeze {
    display: none;
  }
  .page-error {
    padding: var(--war-space-xs, 0.5rem);
    border: var(--war-border-width, 1px) dashed var(--war-color-danger);
    color: var(--war-color-danger);
  }
  .page-image[data-exif='2'] {
    transform: scaleX(-1);
  }
  .page-image[data-exif='3'] {
    transform: rotate(180deg);
  }
  .page-image[data-exif='4'] {
    transform: scaleY(-1);
  }
  .page-image[data-exif='5'] {
    transform: rotate(90deg) scaleY(-1);
  }
  .page-image[data-exif='6'] {
    transform: rotate(90deg);
  }
  .page-image[data-exif='7'] {
    transform: rotate(-90deg) scaleY(-1);
  }
  .page-image[data-exif='8'] {
    transform: rotate(-90deg);
  }
  .page-image {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .page-text {
    margin: 0;
    white-space: pre-wrap;
    font-family: var(--war-font-family-mono, monospace);
  }
  .empty,
  .loading,
  .error,
  .password,
  .rejection {
    padding: var(--war-space-xs, 0.5rem);
  }
  .empty {
    margin: auto;
    text-align: center;
  }
  .overlay {
    position: absolute;
    inset: 2.5rem 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs, 0.5rem);
    background: var(--war-color-surface);
  }
  .overlay.over-document {
    opacity: 0.95;
  }
  .error {
    color: var(--war-color-danger);
  }
  .progress-bar {
    width: min(20rem, 80%);
  }
  .drop {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px dashed var(--war-color-focus-ring);
    background: var(--war-color-surface);
    opacity: 0.92;
  }
  .rejection {
    color: var(--war-color-danger);
    border-bottom: var(--war-border-width, 1px) solid var(--war-color-border);
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
