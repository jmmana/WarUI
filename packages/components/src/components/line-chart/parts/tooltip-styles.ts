/** The tooltip, the crosshair and the focus ring, adopted with the code that draws them. */
import { css } from 'lit';

const styles = css`
  .crosshair {
    stroke: var(--war-linechart-axis-line, var(--war-color-border));
    stroke-dasharray: 3 3;
    pointer-events: none;
  }
  .focus-marker {
    stroke-width: 2;
  }
  /* This sheet comes last: forced colours keep the stroke of every marker. */
  @media not (forced-colors: active) {
    .focus-marker {
      stroke: var(--war-linechart-focus, var(--war-color-text));
    }
  }
  .tooltip {
    position: absolute;
    pointer-events: none;
    z-index: 2;
    min-width: 120px;
    padding: 8px 10px;
    border-radius: 6px;
    border: 1px solid
      var(--war-linechart-tooltip-border, var(--war-color-border));
    background: var(--war-linechart-tooltip-bg, var(--war-color-surface));
    color: var(--war-linechart-text, var(--war-color-on-surface));
    font: 12px/1.4 var(--war-font-family, system-ui, sans-serif);
    box-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 20%, transparent);
  }
  .tooltip b {
    display: block;
    margin-bottom: 4px;
  }
  .tooltip .row {
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: space-between;
  }
  .tooltip .row span.name {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .tooltip .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
  }
`;

/** Adds the rules of what the pointer and the keys draw to a chart, once. */
export function applyTooltipStyles(root: ShadowRoot | null): void {
  const sheet = styles.styleSheet;
  if (sheet && root && !root.adoptedStyleSheets.includes(sheet))
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}
