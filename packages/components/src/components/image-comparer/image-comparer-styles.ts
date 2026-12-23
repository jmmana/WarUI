import { css } from 'lit';

export const imageComparerStyles = css`
  :host {
    display: block;
    min-inline-size: min(20rem, 80vw);
    --_split: var(--war-color-surface, var(--_theme-surface));
  }
  .kit {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }
  :host([open]) .frame {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
    padding: 1rem;
    background: color-mix(
      in srgb,
      var(--war-color-surface, Canvas) 96%,
      transparent
    );
    overflow: auto;
  }
  .tile {
    position: absolute;
    pointer-events: none;
  }
  .placeholder {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-size: cover;
    transition: opacity 0.3s;
  }
  .stage {
    position: relative;
    overflow: hidden;
    aspect-ratio: 8 / 5;
    border-radius: var(--_radius);
    touch-action: none;
    direction: ltr;
    user-select: none;
  }
  .stage.side {
    display: flex;
    gap: var(--_gap);
  }
  .side .layer {
    position: relative;
    flex: 1;
    overflow: hidden;
  }
  .side[data-orientation='vertical'] {
    flex-direction: column;
  }
  .layer {
    position: absolute;
    inset: 0;
  }
  .layer img,
  .layer video {
    inline-size: 100%;
    block-size: 100%;
    pointer-events: none;
  }
  .divider {
    position: absolute;
    background: var(--_accent);
    box-shadow: 0 0 0.4rem color-mix(in srgb, currentColor 60%, transparent);
    inline-size: 3px;
    inset-block: 0;
    translate: -50%;
    cursor: ew-resize;
  }
  [data-orientation='vertical'] > .divider {
    inline-size: 100%;
    block-size: 3px;
    inset-block: auto;
    inset-inline: 0;
    translate: 0 -50%;
    cursor: ns-resize;
  }
  .knob {
    position: absolute;
    inset: 0;
    margin: auto;
    inline-size: 2.5rem;
    block-size: 2.5rem;
    translate: calc(-1.25rem + 1.5px) 0;
    display: grid;
    place-items: center;
    border-radius: 50%;
    border: 2px solid var(--_accent);
    background: var(--_surface);
  }
  [data-orientation='vertical'] .knob {
    translate: 0 calc(-1.25rem + 1.5px);
    inset-block-start: 0;
    inset-block-end: auto;
  }
  :host([handle='square']) .knob {
    border-radius: 0.3rem;
  }
  :host([handle='bar']) .knob {
    inline-size: 0.75rem;
    translate: -0.3rem 0;
    border-radius: 1rem;
    font-size: 0;
  }
  :host([dragging]) .knob {
    scale: 1.15;
  }
  .tag {
    position: absolute;
    inset-block-start: 0.5rem;
    padding: 0.1rem 0.5rem;
    background: var(--_surface);
    border-radius: var(--_radius);
  }
  .first {
    left: 0.5rem;
  }
  .second {
    right: 0.5rem;
  }
  .side .tag {
    left: 0.5rem;
    right: auto;
  }
  .heat {
    position: absolute;
    border: 2px solid;
    pointer-events: none;
  }
  .lens {
    position: absolute;
    inset: 0;
  }
  .pin {
    position: absolute;
    translate: -50% -50%;
    border-radius: 50%;
  }
  .cross {
    position: absolute;
    pointer-events: none;
    border: 0 solid var(--_accent);
  }
  .ruler {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background-image:
      linear-gradient(to right, currentColor 1px, transparent 1px),
      linear-gradient(to bottom, currentColor 1px, transparent 1px);
    background-size: 10% 10%;
    opacity: 0.35;
  }
  .map {
    position: absolute;
    right: 0.5rem;
    bottom: 0.5rem;
    inline-size: 6rem;
    border: 1px solid var(--_border);
  }
  .map img {
    display: block;
    inline-size: 100%;
  }
  .map span {
    position: absolute;
    border: 2px solid var(--_accent);
  }
  .bar,
  .thumbs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--_gap);
    align-items: center;
  }
  .thumbs img {
    inline-size: 4rem;
    display: block;
  }
  [aria-current='true'] {
    border: 2px solid var(--_accent);
  }
  :host(:fullscreen) {
    background: var(--_surface, Canvas);
    overflow: auto;
  }
`;
