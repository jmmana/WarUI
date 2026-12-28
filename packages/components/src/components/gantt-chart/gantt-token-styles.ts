/** The layout tokens: header rows, splitter and pane border. */
import { css } from 'lit';

export const tokenStyles = css`
  .head {
    block-size: var(
      --head,
      calc(2 * var(--war-gantt-header-tier-height, var(--tier-density, 24px)))
    );
  }
  .tier {
    block-size: var(--war-gantt-header-tier-height, var(--tier-density, 24px));
  }
  .tick {
    line-height: var(--war-gantt-header-tier-height, var(--tier-density, 24px));
  }
  .splitter {
    inline-size: var(--war-gantt-splitter-width, 1px);
    background: var(--war-gantt-pane-border, var(--war-color-border));
  }
  /* Never under 24px to press, whatever the line looks like. */
  .splitter:not(.fixed)::after {
    inset-inline: calc(
      (
          var(--war-gantt-splitter-width, 1px) - max(
              24px,
              var(--war-gantt-splitter-hit-area, 24px)
            )
        ) /
        2
    );
  }
  .token-probe {
    position: absolute;
    visibility: hidden;
    block-size: var(--war-gantt-row-height, 0px);
    inline-size: var(--war-gantt-header-tier-height, 0px);
  }
`;
