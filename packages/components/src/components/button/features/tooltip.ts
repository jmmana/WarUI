/**
 * Truncation tooltip: the bubble that shows a clipped label.
 * Roadmap IDs: none in source (truncateTooltip).
 */
import { css } from 'lit';

export const styles = css`
  @layer war.components {
    /* Truncation tooltip */
    [part='tooltip'] {
      position: absolute;
      inset-block-end: calc(100% + var(--war-space-xs));
      inset-inline-start: 50%;
      transform: translateX(-50%);
      z-index: var(--war-z-tooltip, 300);
      max-inline-size: min(20rem, 80vw);
      padding-block: var(--war-space-2xs);
      padding-inline: var(--war-space-sm);
      border-radius: var(--war-radius-sm);
      background-color: var(--war-color-on-surface);
      color: var(--war-color-surface);
      font-size: var(--war-font-size-xs);
      font-weight: var(--war-font-weight-normal);
      line-height: var(--war-line-height-normal);
      white-space: normal;
      pointer-events: none;
      box-shadow: var(--war-elevation-sm);
    }

    [part='tooltip'][hidden] {
      display: none;
    }
  }
`;
