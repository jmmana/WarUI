import { erTableTokens } from '@warlockcode/warui-themes';
import { css, unsafeCSS } from 'lit';

export const styles = css`
  .er-node[data-table-color] .er-header {
    fill: var(--war-er-table-color);
  }
  .er-node[data-table-color] .er-title {
    fill: var(--war-er-table-text, inherit);
  }
  .war-er-toggle {
    cursor: pointer;
  }
  .war-er-toggle rect {
    fill: transparent;
  }
  .war-er-toggle text {
    fill: var(--war-diagram-color-on-surface, CanvasText);
    font-size: 12px;
    text-anchor: middle;
    dominant-baseline: middle;
    text-decoration: underline;
  }
  .war-er-toggle:focus-visible rect {
    stroke: var(--war-diagram-selection, Highlight);
    stroke-width: 2px;
  }
  .war-er-note {
    fill: var(--war-diagram-note, ${unsafeCSS(erTableTokens.note)});
    stroke: var(--war-diagram-color-surface, Canvas);
    stroke-width: 1.5px;
  }
  .war-er-legend {
    position: absolute;
    inset-block-end: 28px;
    inset-inline-start: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 4px 8px;
    border: 1px solid var(--war-diagram-color-border, GrayText);
    border-radius: 4px;
    background: var(--war-diagram-color-surface, Canvas);
    color: var(--war-diagram-color-on-surface, CanvasText);
    font-size: 12px;
  }
  .war-er-legend svg {
    flex: none;
    inline-size: 32px;
    block-size: 8px;
    min-block-size: 0;
    background: none;
    border: 0;
  }
  .war-er-legend line {
    stroke: currentColor;
    stroke-width: 2px;
    stroke-dasharray: 6 4;
  }
`;
