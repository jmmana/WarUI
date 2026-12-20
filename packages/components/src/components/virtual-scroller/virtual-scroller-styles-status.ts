import { css } from 'lit';

export const virtualScrollerStatusStyles = css`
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
`;
