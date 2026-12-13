import { css } from 'lit';
export const pickerStyles = css`
  :host {
    display: inline-block;
    max-width: 100%;
  }
  :host([responsive]) {
    display: block;
  }
  .panel[data-density='compact'] {
    --war-color-picker-gap: 8px;
    --war-color-picker-slider: 16px;
  }
  .panel {
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    padding: var(--war-color-picker-gap, 12px);
    width: var(--war-color-picker-width, 240px);
    max-width: 100%;
  }
  .layout {
    display: flex;
    flex-direction: column;
    gap: var(--war-color-picker-gap, 12px);
  }
  [role='slider'] {
    position: relative;
    touch-action: none;
    min-width: 24px;
    min-height: 24px;
    cursor: crosshair;
  }
  .area {
    width: 100%;
    aspect-ratio: 1.5;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    position: absolute;
    inset: 0;
  }
  .slider {
    height: max(24px, var(--war-color-picker-slider, 24px));
  }
  .thumb {
    position: absolute;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid var(--war-color-on-surface);
    box-shadow: 0 0 0 1px var(--war-color-surface);
    transform: translate(-50%, -50%);
    pointer-events: none;
  }
  .slider .thumb {
    top: 50%;
  }
  [aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
  .swatch {
    position: relative;
    width: 32px;
    height: 32px;
    min-width: 24px;
    border: 1px solid var(--war-color-border);
    background: var(--war-color-surface);
  }
  .preview {
    height: 32px;
    position: relative;
  }
  .trigger {
    display: flex;
    align-items: center;
    width: 100%;
  }
  input {
    min-width: 0;
    width: 100%;
    color: inherit;
    background: var(--war-color-surface);
    border: 1px solid var(--war-color-border);
    padding: 8px;
    font: inherit;
  }
  .vertical {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 24px 24px;
    align-items: stretch;
  }
  .vertical .area {
    height: 100%;
    min-height: 120px;
    aspect-ratio: auto;
  }
  .vertical .slider {
    height: 100%;
    min-height: 120px;
  }
  .vertical .slider .thumb {
    left: 50%;
  }
  .vertical .preview,
  .vertical .inputs,
  .vertical .eyedropper {
    grid-column: 1 / -1;
  }
  .disc {
    position: relative;
    width: 100%;
    aspect-ratio: 1;
    touch-action: none;
    cursor: crosshair;
    border-radius: 50%;
  }
  .disc .dslider {
    position: absolute;
    inset: 0;
    pointer-events: none;
    min-width: 0;
    min-height: 0;
  }
  .disc .dslider:focus-visible {
    outline: none;
  }
  .disc .dslider:focus-visible .thumb {
    outline: 2px solid var(--war-color-primary, var(--war-color-on-surface));
    outline-offset: 2px;
  }
  .overlay {
    position: fixed;
    z-index: var(--war-overlay-z-index, 1000);
    max-width: calc(100vw - 16px);
    max-height: calc(100vh - 16px);
    overflow: auto;
  }
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: var(--war-overlay-z-index, 1000);
    background: var(--war-color-backdrop, var(--war-color-surface));
    opacity: 0.6;
  }
  .overlay[data-portal='inline'] {
    position: absolute;
  }
  :host(:where([portal-target='inline'])) {
    position: relative;
  }
  .overlay.modal,
  .overlay.bottom-sheet {
    z-index: calc(var(--war-overlay-z-index, 1000) + 1);
  }
  .overlay.modal {
    inset: 50% auto auto 50%;
    transform: translate(-50%, -50%);
  }
  .overlay.bottom-sheet {
    inset: auto 0 0 0;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    padding-bottom: calc(
      var(--war-color-picker-gap, 12px) + env(safe-area-inset-bottom, 0px)
    );
    animation: war-color-picker-slide 200ms ease-out;
  }
  .overlay[data-sheet-height='half'] {
    min-height: 50vh;
  }
  .overlay[data-sheet-height='full'] {
    min-height: calc(100vh - 16px);
  }
  .grab {
    display: flex;
    justify-content: center;
    touch-action: none;
  }
  .grab button {
    width: 48px;
    height: 24px;
    border: 0;
    background: var(--war-color-border);
    border-radius: 12px;
  }
  @keyframes war-color-picker-slide {
    from {
      transform: translateY(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .overlay.bottom-sheet {
      animation: none;
    }
  }
  .footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    padding-top: 8px;
  }
  .footer button {
    min-width: 24px;
    min-height: 24px;
  }
  button {
    color: inherit;
    font: inherit;
  }
`;
