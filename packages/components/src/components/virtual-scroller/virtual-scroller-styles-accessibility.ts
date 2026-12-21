import { css } from 'lit';

/** Screen reader, print, motion and indicator styles. */
export const virtualScrollerAccessibilityStyles = css`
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
