import { css } from 'lit';

export const imageViewerStyles = css`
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
  .stage {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    block-size: 18rem;
    border-radius: var(--_radius);
    touch-action: none;
    background: var(--_surface);
  }
  :host([framed]) .stage {
    border: 6px solid var(--_border);
    box-shadow: 0 0.5rem 1.5rem
      color-mix(in srgb, currentColor 30%, transparent);
  }
  .picture {
    position: relative;
    inline-size: 100%;
    block-size: 100%;
  }
  .picture > img {
    inline-size: 100%;
    block-size: 100%;
    user-select: none;
    -webkit-user-drag: none;
  }
  :host([transition='fade']) .picture > img {
    animation: fade 0.3s;
  }
  :host([transition='slide']) .picture > img {
    animation: slide 0.3s;
  }
  @keyframes fade {
    from {
      opacity: 0;
    }
  }
  @keyframes slide {
    from {
      translate: 2rem;
      opacity: 0;
    }
  }
  .ambient {
    position: absolute;
    inset: 0;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    filter: blur(2rem);
    opacity: 0.6;
  }
  .bar,
  .thumbs,
  .marks {
    display: flex;
    flex-wrap: wrap;
    gap: var(--_gap);
    align-items: center;
  }
  .thumbs {
    flex-wrap: nowrap;
    overflow-x: auto;
  }
  .thumbs button,
  .sheet button {
    padding: 2px;
    flex: none;
  }
  .thumbs img {
    inline-size: 4rem;
    block-size: 3rem;
    object-fit: cover;
    display: block;
  }
  .sheet {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
    gap: var(--_gap);
    max-block-size: 18rem;
    overflow: auto;
  }
  .sheet img {
    inline-size: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
  }
  [aria-current='true'],
  [aria-pressed='true'] {
    border: 2px solid var(--_accent);
  }
  .note {
    position: absolute;
    border: 2px solid var(--_accent);
    min-inline-size: 1rem;
    min-block-size: 1rem;
    border-radius: 0.25rem;
    padding: 0;
    background: transparent;
  }
  .map {
    position: absolute;
    inset-inline-end: 0.5rem;
    inset-block-end: 0.5rem;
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
  .mark {
    position: absolute;
    inset-block-end: 0.5rem;
    inset-inline-start: 0.5rem;
    opacity: 0.7;
    pointer-events: none;
  }
  .menu {
    position: absolute;
    display: flex;
    flex-direction: column;
    background: var(--_surface);
    border: 1px solid var(--_border);
  }
  :host([mode='page']) .stage {
    block-size: 80vh;
  }
  :host([mode='lightbox'][open]) {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: var(--_surface, Canvas);
    padding: 1rem;
    overflow: auto;
  }
  :host([mode='lightbox']:not([open])) {
    display: none;
  }
  @container (max-width: 22rem) {
    .stage {
      block-size: 12rem;
    }
  }
`;
