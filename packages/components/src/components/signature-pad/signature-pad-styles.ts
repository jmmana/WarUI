import { css } from 'lit';

/** Styles of the signature pad. */
export const signaturePadStyles = css`
    :host {
      display: block;
      container-type: inline-size;
      min-inline-size: min(20rem, 80vw);
    }
    .kit {
      display: flex;
      flex-direction: column;
      gap: var(--_gap);
    }
    .surface {
      position: relative;
      border: 1px solid var(--_border);
      border-radius: var(--_radius);
      background: var(--_surface);
      overflow: auto;
    }
    svg {
      display: block;
      color: var(--_text);
      touch-action: none;
      cursor: crosshair;
      inline-size: 100%;
      block-size: auto;
    }
    :host([drawing]) .surface {
      border-color: var(--_accent);
    }
    :host([invalid][touched]) .surface {
      border-color: var(--war-color-danger, currentColor);
      border-width: 2px;
    }
    :host([readonly]) svg,
    :host([disabled]) svg {
      cursor: default;
    }
    :host([disabled]) .surface {
      opacity: 0.6;
    }
    svg:focus-visible {
      outline: 2px solid var(--_accent);
      outline-offset: -3px;
    }
    .placeholder {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      pointer-events: none;
      opacity: 0.7;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      gap: var(--_gap);
    }
    :host([hand='left']) .toolbar {
      justify-content: flex-start;
    }
    :host([hand='right']) .toolbar {
      justify-content: flex-end;
    }
    [aria-pressed='true'] {
      border-color: var(--_accent);
      border-width: 2px;
    }
    .script {
      display: block;
      font-size: 2.5em;
      min-block-size: 1.4em;
    }
    :host([low-vision]) .surface {
      border: 3px solid currentColor;
    }
    :host([low-vision]) button {
      min-block-size: 3rem;
      border-width: 2px;
      border-color: currentColor;
    }
    :host([expanded]) {
      position: fixed;
      inset: 0;
      z-index: 1000;
      background: var(--_surface, Canvas);
      padding: 1rem;
      overflow: auto;
    }
    .rotate {
      display: none;
    }
    @media (orientation: portrait) {
      :host([expanded]) .rotate {
        display: block;
      }
    }
    @media (forced-colors: active) {
      .surface {
        border-color: CanvasText;
      }
    }
`;
