import { css } from 'lit';

export const virtualScrollerStyles = css`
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
  .hud {
    position: sticky;
    top: 0;
    z-index: 3;
    width: max-content;
    padding: 2px 6px;
    font: 11px/1.4 monospace;
    pointer-events: none;
  }
  .item[data-active] {
    background: var(--war-virtual-scroller-active);
  }
  .item[data-placeholder] {
    opacity: 0.5;
  }
  .jump {
    position: absolute;
    inset-inline-end: 12px;
    inset-block-end: 12px;
    z-index: 2;
    padding: 4px 10px;
    border: 1px solid var(--war-virtual-scroller-border);
    border-radius: 999px;
    background: var(--_surface);
    color: var(--_text);
    font: inherit;
    cursor: pointer;
  }
  .jump[data-direction='top'] {
    inset-block-end: auto;
    inset-block-start: 12px;
  }
  .jump:focus-visible {
    outline: 2px solid var(--war-virtual-scroller-focus);
  }
  .state {
    padding: 8px;
    text-align: center;
  }
  .skeleton {
    display: block;
    block-size: 1em;
    border-radius: 4px;
    background: color-mix(in srgb, var(--_text) 15%, transparent);
    animation: war-vs-pulse 1.2s ease-in-out infinite;
  }
  @keyframes war-vs-pulse {
    50% {
      opacity: 0.4;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
    }
  }
  .slot {
    position: absolute;
    inset-inline: 0;
    overflow: hidden;
  }
  .slot-header {
    inset-block-start: 0;
  }
  .slot-footer {
    inset-block-end: 0;
  }
  .sticky {
    position: sticky;
    inset-block-start: var(--war-vs-top, 0);
    z-index: 3;
    margin-block: var(--war-vs-pad, 0) calc(-1 * var(--war-vs-pad, 0));
    background: var(--_surface);
  }
  .stack[data-last] {
    will-change: transform;
  }
  .stickybottom {
    position: sticky;
    inset-block-end: var(--war-vs-bottom, 0);
    z-index: 3;
    background: var(--_surface);
  }
  :host([orientation='horizontal']) .sticky {
    inset-block-start: auto;
    inset-inline-start: var(--war-vs-top, 0);
    margin-block: 0;
    margin-inline: var(--war-vs-pad, 0) calc(-1 * var(--war-vs-pad, 0));
    inline-size: max-content;
  }
  .item[data-kind='header'] {
    font-weight: 600;
  }
  .twisty {
    all: unset;
    cursor: pointer;
    inline-size: 1.25em;
    display: inline-block;
  }
  .rail {
    position: absolute;
    inset-block: 8px;
    inset-inline-end: 4px;
    z-index: 4;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    font-size: 0.7em;
  }
  :host([index-position='start']) .rail {
    inset-inline-end: auto;
    inset-inline-start: 4px;
  }
  :host([orientation='horizontal']) .rail {
    inset-block: auto 4px;
    inset-inline: 8px;
    flex-direction: row;
  }
  .rail button {
    all: unset;
    cursor: pointer;
    padding: 0 4px;
    color: var(--_text);
  }
  .rail button[data-empty] {
    opacity: 0.4;
  }
  .rail button[data-active] {
    font-weight: 700;
    color: var(--_accent);
  }
  .bubble {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-end: 40px;
    z-index: 5;
    padding: 8px 14px;
    border-radius: 8px;
    background: var(--_surface);
    border: 1px solid var(--war-virtual-scroller-border);
    color: var(--_text);
  }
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
  .refresh {
    position: absolute;
    inset-block-start: 0;
    inset-inline: 0;
    z-index: 6;
    text-align: center;
    padding: 4px;
    background: var(--_surface);
    color: var(--_text);
  }
  .debug {
    position: sticky;
    inset-block-start: 0;
    z-index: 1;
    font: inherit;
    font-size: 0.75em;
  }
  .row,
  .rowgroup,
  .gridcell {
    display: contents;
  }
  .cell:focus-visible,
  .cell[data-active] {
    outline: var(--war-virtual-scroller-focus-width, 3px) solid
      var(--war-virtual-scroller-focus);
    outline-offset: -2px;
  }
  .srlive {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .hint {
    padding: 4px 8px;
    color: var(--_text);
    background: var(--_surface);
  }
  .fallback {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    padding: 4px 0;
    color: var(--_text);
  }
  .fallback button,
  .fallback input,
  .jump,
  .state button,
  .rail button,
  .selectall {
    min-inline-size: var(--war-vs-target, 24px);
    min-block-size: var(--war-vs-target, 24px);
  }
  .found {
    position: absolute;
  }
  .printout,
  .track {
    display: none;
  }
  .printhead {
    display: table-header-group;
  }
  :host([data-custom-scrollbar]) .viewport {
    scrollbar-width: none;
  }
  :host([data-custom-scrollbar]) .track {
    display: block;
    position: absolute;
    inset-block: 0;
    inset-inline-end: 0;
    inline-size: var(--war-vs-target, 24px);
    touch-action: none;
  }
  .thumb {
    inline-size: 100%;
    min-block-size: var(--war-vs-target, 24px);
    border-radius: 999px;
    background: color-mix(in srgb, var(--_text) 45%, transparent);
  }
  :host([data-reduced-motion]) .skeleton,
  :host([data-reduced-motion]) .item[data-placeholder] {
    animation: none;
  }
  :host([selection-indicator='checkmark']) .item[data-selected],
  :host([selection-indicator='both']) .item[data-selected] {
    background: none;
  }
  :host([selection-indicator='both']) .item[data-selected] {
    background: var(--war-virtual-scroller-selected, var(--_border));
  }
  :host([selection-indicator='checkmark']) .item[data-selected]::before,
  :host([selection-indicator='both']) .item[data-selected]::before {
    content: '\\2713\\00a0';
  }
  @media (forced-colors: active) {
    .item[data-selected] {
      background: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }
    .item[data-selected]::before {
      content: '\\2713\\00a0';
    }
    .item[data-focused]:focus-visible,
    .item[data-active],
    .viewport:focus-visible,
    .cell[data-active] {
      outline: 3px solid CanvasText;
      outline-offset: -3px;
    }
    .item[aria-disabled='true'] {
      color: GrayText;
      opacity: 1;
    }
    .item[data-placeholder],
    .skeleton {
      border: 1px dashed CanvasText;
      background: none;
    }
    .item[data-placeholder]::after {
      content: attr(aria-label);
    }
    .thumb {
      background: CanvasText;
    }
  }
  @media print {
    .printout {
      display: block;
    }
    .viewport,
    .track,
    .fallback {
      display: none;
    }
    .printout table {
      inline-size: 100%;
      border-collapse: collapse;
    }
    .printout tr {
      break-inside: avoid;
    }
  }
  .item[data-isolate] {
    unicode-bidi: isolate;
  }
  .item[data-pinned] {
    z-index: 2;
  }
  .position {
    position: absolute;
    inset-block-end: 4px;
    inset-inline-start: 8px;
    z-index: 5;
    padding: 2px 8px;
    border-radius: 6px;
    background: var(--_surface);
    color: var(--_text);
  }
  .position bdi {
    unicode-bidi: isolate;
  }
  .rail {
    margin-inline-end: var(--war-vs-rail-inset, 0px);
  }
`;
