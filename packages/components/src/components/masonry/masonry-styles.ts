import { css } from 'lit';

export const masonryStyles = css`
  :host {
    display: block;
    --war-masonry-item-bg: var(--_surface);
    --war-masonry-item-border: var(--_border);
    --war-masonry-item-radius: var(--_radius);
    --war-masonry-item-shadow: none;
    --war-masonry-item-padding: 0.75rem;
    --war-masonry-duration: 300ms;
    --war-masonry-easing: cubic-bezier(0.2, 0, 0, 1);
    --war-masonry-focus: var(--_accent);
  }
  .kit {
    color: var(--_text);
  }
  .container {
    position: relative;
    inline-size: 100%;
  }
  ::slotted(*),
  .item {
    position: absolute;
    inset-block-start: 0;
    left: 0; /* positions are physical; RTL is mirrored in the layout */
    box-sizing: border-box;
    margin: 0;
    background: var(--war-masonry-item-bg);
    border: 1px solid var(--war-masonry-item-border);
    border-radius: var(--war-masonry-item-radius);
    box-shadow: var(--war-masonry-item-shadow);
    padding: var(--war-masonry-item-padding);
    overflow-wrap: anywhere;
  }
  .item {
    list-style: none;
  }
  ::slotted(*:focus-visible),
  .item:focus-visible {
    outline: 2px solid var(--war-masonry-focus);
    outline-offset: 2px;
  }
  ::slotted([data-grabbed]),
  .item[data-grabbed] {
    opacity: 0.7;
    z-index: 2;
  }
  ::slotted([hidden]),
  .item[hidden] {
    display: none;
  }
  .kit[data-density='compact'] {
    --war-masonry-item-padding: 0.4rem;
  }
  .kit[data-density='spacious'] {
    --war-masonry-item-padding: 1.1rem;
  }
  [data-touch='large'] ::slotted(*),
  [data-touch='large'] .item {
    min-block-size: 44px;
    min-inline-size: 44px;
  }
  [data-forced='active'] ::slotted(*),
  [data-forced='active'] .item {
    border: 2px solid CanvasText;
  }
  @media (forced-colors: active) {
    ::slotted(*),
    .item {
      border: 2px solid CanvasText;
    }
    ::slotted(*:focus-visible),
    .item:focus-visible {
      outline-color: Highlight;
    }
  }
  [part='empty'],
  [part='loading'],
  [part='error'] {
    padding: 1rem;
    text-align: center;
  }
  @media print {
    ::slotted(*),
    .item {
      break-inside: avoid;
      box-shadow: none;
    }
  }
`;
