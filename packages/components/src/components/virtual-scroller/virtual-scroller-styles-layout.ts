import { css } from 'lit';

/** Host, viewport, sizer and item layout styles. */
export const virtualScrollerLayoutStyles = css`
  :host {
    display: block;
    position: relative;
    --war-virtual-scroller-radius: var(--_radius);
    --war-virtual-scroller-border: var(--_border);
    --war-virtual-scroller-focus: var(--_accent);
    --war-virtual-scroller-active: var(--_border);
  }
  .viewport {
    box-sizing: border-box;
    position: relative;
    overflow: auto;
    border: 1px solid var(--war-virtual-scroller-border);
    border-radius: var(--war-virtual-scroller-radius);
    contain: strict;
  }
  .viewport:focus-visible {
    outline: var(--war-virtual-scroller-focus-width, 3px) solid
      var(--war-virtual-scroller-focus);
    outline-offset: -2px;
  }
  .sizer {
    position: relative;
    inline-size: 100%;
  }
  :host([orientation='horizontal']) .sizer {
    inline-size: auto;
    block-size: 100%;
  }
  .item {
    position: absolute;
    box-sizing: border-box;
    left: 0;
    right: 0;
    overflow: hidden;
  }
  :host([orientation='horizontal']) .item {
    top: 0;
    bottom: 0;
    right: auto;
  }
  :host(:not([containment='none'])) .item {
    contain: layout style;
  }
  :host([containment='strict']) .item {
    contain: layout paint style;
  }
  :host(:not([containment='none'])) .item[data-overscan] {
    content-visibility: auto;
    contain-intrinsic-size: auto var(--war-vs-intrinsic, 40px);
  }
  :host([data-target]) .viewport {
    overflow: visible;
  }
  :host([overscroll-behavior='contain']) .viewport {
    overscroll-behavior: contain;
  }
  :host([overscroll-behavior='none']) .viewport {
    overscroll-behavior: none;
  }
  :host([container-type='inline-size']) .viewport {
    container-type: inline-size;
  }
  :host([container-type='size']) .viewport {
    container-type: size;
  }
  :host([render-mode='static']) .item {
    position: static;
  }
  :host([render-mode='static']) .sizer {
    height: auto;
  }
  .staticnote {
    margin: 0;
    padding: 4px 8px;
  }
  .item {
    break-inside: avoid;
  }
  .overlay {
    position: absolute;
    inset: 0;
    z-index: 4;
    overflow: hidden;
    pointer-events: none;
  }
  .band {
    position: absolute;
    inset-inline: 0;
    background: currentcolor;
    opacity: 0.08;
  }
  .band[data-band='visible'] {
    opacity: 0.16;
  }
  .overlay-hud {
    position: absolute;
    padding: 2px 6px;
    font: 11px/1.4 monospace;
  }
  .overlay-hud[data-position='top-start'] {
    top: 0;
    inset-inline-start: 0;
  }
  .overlay-hud[data-position='top-end'] {
    top: 0;
    inset-inline-end: 0;
  }
  .overlay-hud[data-position='bottom-start'] {
    bottom: 0;
    inset-inline-start: 0;
  }
  .overlay-hud[data-position='bottom-end'] {
    bottom: 0;
    inset-inline-end: 0;
  }
  .moves {
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    display: flex;
    align-items: center;
  }
  .move {
    min-block-size: var(--war-vs-target, 24px);
    min-inline-size: var(--war-vs-target, 24px);
  }
`;
