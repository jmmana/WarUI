import { css } from 'lit';

export const virtualScrollerViewportStyles = css`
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
`;
