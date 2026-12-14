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
