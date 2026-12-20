import { css } from 'lit';

export const virtualScrollerSelectionStyles = css`
  .item[data-selected] {
    background: var(--war-virtual-scroller-selected, var(--_border));
  }
  .item[data-focused]:focus-visible,
  .item[data-focused][data-active] {
    outline: var(--war-virtual-scroller-focus-width, 3px) solid
      var(--war-virtual-scroller-focus);
    outline-offset: -2px;
  }
  .item[aria-disabled='true'] {
    opacity: 0.5;
  }
  .item[data-dragging] {
    opacity: 0.4;
  }
  .item[data-grabbed] {
    outline: 2px dashed var(--war-virtual-scroller-focus);
  }
  .check {
    display: inline-block;
    box-sizing: border-box;
    inline-size: 1em;
    block-size: 1em;
    margin-inline-end: 0.5em;
    vertical-align: middle;
    border: 1px solid var(--war-virtual-scroller-border);
    border-radius: 3px;
  }
  .check[data-checked] {
    background: var(--war-virtual-scroller-focus);
  }
  .viewport[data-reorderable] {
    user-select: none;
  }
  :host([data-dragging]) .viewport {
    user-select: none;
    cursor: grabbing;
  }
  .dragpreview {
    position: fixed;
    z-index: 20;
    padding: 4px 10px;
    border-radius: 6px;
    background: var(--_surface);
    border: 1px solid var(--war-virtual-scroller-border);
    color: var(--_text);
    pointer-events: none;
    opacity: 0.9;
  }
  .dropline {
    position: absolute;
    left: 0;
    right: 0;
    block-size: 2px;
    background: var(--war-virtual-scroller-focus);
    pointer-events: none;
    z-index: 4;
  }
  .selectall {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    z-index: 3;
    padding: 2px 8px;
    font-size: 0.75em;
    background: var(--_surface);
    border: 1px solid var(--war-virtual-scroller-border);
    cursor: pointer;
  }
  .viewport[data-swipeable] {
    overflow-x: hidden;
    touch-action: pan-y;
  }
  .item[data-swipe] {
    overflow: visible;
    translate: var(--war-vs-swipe, 0) 0;
  }
  .swipeactions {
    position: absolute;
    inset-block: 0;
    display: flex;
  }
  .swipeactions[data-edge='end'] {
    inset-inline-start: 100%;
  }
  .swipeactions[data-edge='start'] {
    inset-inline-end: 100%;
  }
`;
