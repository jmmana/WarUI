import { css } from 'lit';

/** The frame, the stage and the states every viewer shows. */
export const pdfViewerStyles = css`
  :host {
    display: block;
    block-size: var(--war-pdf-viewer-block-size, 36rem);
    --_accent: var(--war-pdf-viewer-accent, var(--war-color-primary));
    --_radius: var(--war-pdf-viewer-radius, var(--war-radius-md, 0.5rem));
    --_border: var(--war-color-border);
    --_surface: var(--war-color-surface);
  }
  :host([hidden]) {
    display: none;
  }
  .frame {
    display: flex;
    flex-direction: column;
    block-size: 100%;
    overflow: hidden;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    container-type: inline-size;
  }
  .body {
    position: relative;
    display: flex;
    flex: 1;
    min-block-size: 0;
  }
  .stage {
    position: relative;
    display: flex;
    flex: 1;
    min-inline-size: 0;
    background: var(
      --war-pdf-viewer-stage-bg,
      color-mix(in srgb, var(--war-color-on-surface) 10%, var(--_surface))
    );
  }
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.25rem 0.75rem;
    min-block-size: 3rem;
    padding: 0.375rem 0.5rem;
    border-block-end: 1px solid var(--_border);
  }
  .sidebar {
    display: flex;
    flex-direction: column;
    flex: none;
    inline-size: var(--war-pdf-viewer-sidebar-inline-size, 13rem);
    min-block-size: 0;
    border-inline-end: 1px solid var(--_border);
    background: var(--_surface);
  }
  @container (max-width: 30rem) {
    .sidebar {
      position: absolute;
      z-index: 1;
      inset-block: 0;
      inset-inline-start: 0;
      box-shadow: 0 0 12px
        color-mix(in srgb, var(--war-color-on-surface) 30%, transparent);
    }
  }
  @container (max-width: 38rem) {
    .toolbar {
      min-block-size: 5.5rem;
    }
  }
  .status {
    display: grid;
    flex: 1;
    place-content: center;
    justify-items: center;
    gap: 0.5rem;
    padding: 1rem;
    text-align: center;
  }
  .status p {
    margin: 0.5rem 0;
  }
  .error {
    color: var(--war-color-danger, var(--war-color-on-surface));
  }
  .password {
    display: grid;
    gap: 0.5rem;
    inline-size: min(20rem, 100%);
  }
  input,
  select,
  button {
    font: inherit;
    font-size: 0.875rem;
    color: inherit;
  }
  input,
  select {
    box-sizing: border-box;
    min-block-size: 2.25rem;
    padding: 0.25rem 0.5rem;
    border: 1px solid var(--war-color-border);
    border-radius: 0.375rem;
    background: var(--_surface);
  }
  .action {
    min-block-size: 2.25rem;
    padding: 0.25rem 1rem;
    border: 1px solid var(--_accent);
    border-radius: 0.375rem;
    background: transparent;
    cursor: pointer;
  }
  .control {
    display: inline-grid;
    place-items: center;
    min-inline-size: 2.25rem;
    block-size: 2.25rem;
    padding: 0 0.25rem;
    border: 0;
    border-radius: 0.375rem;
    background: transparent;
    cursor: pointer;
  }
  .control:hover:not(:disabled) {
    background: color-mix(
      in srgb,
      var(--war-color-on-surface) 10%,
      transparent
    );
  }
  .control:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .control[aria-pressed='true'] {
    box-shadow: inset 0 -2px var(--_accent);
    color: var(--_accent);
  }
  .icon {
    inline-size: 1.25rem;
    block-size: 1.25rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.75;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .is-directional:dir(rtl) {
    scale: -1 1;
  }
  .spinner {
    display: inline-block;
    inline-size: 2rem;
    block-size: 2rem;
    border: 3px solid var(--_border);
    border-block-start-color: var(--_accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      rotate: 1turn;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .spinner {
      animation-duration: 3s;
    }
  }
`;
