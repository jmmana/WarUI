/** Patterns, icons and the legend (loaded with statuses, links or `legend`). */
import { css } from 'lit';

export const cueStyles = css`
  /* Two tones, so that one of them stands out on any bar. */
  .pattern {
    --a: var(--war-color-on-surface);
    --b: var(--war-color-surface);
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 45%;
    pointer-events: none;
  }
  .pattern.diagonal {
    background: repeating-linear-gradient(
      45deg,
      var(--a) 0 2px,
      var(--b) 2px 5px
    );
  }
  .pattern.horizontal {
    background: repeating-linear-gradient(
      0deg,
      var(--a) 0 2px,
      var(--b) 2px 4px
    );
  }
  .pattern.vertical {
    background: repeating-linear-gradient(
      90deg,
      var(--a) 0 2px,
      var(--b) 2px 6px
    );
  }
  .pattern.dots {
    background: radial-gradient(var(--a) 40%, var(--b) 45%) 0 0 / 5px 5px;
  }
  .pattern.cross {
    background:
      repeating-linear-gradient(90deg, var(--a) 0 1px, transparent 1px 5px),
      repeating-linear-gradient(0deg, var(--a) 0 1px, var(--b) 1px 4px);
  }
  .sign {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 2px;
    translate: 0 -50%;
    inline-size: 14px;
    block-size: 14px;
    border-radius: 50%;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    z-index: 2;
    pointer-events: none;
  }
  .sign svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }
  /* A bar too short for its icon shows it just after. */
  .bar.narrow .sign,
  .milestone .sign {
    inset-inline-start: calc(100% + 4px);
  }
  .milestone .sign {
    inset-inline-start: 9px;
  }
  .bar.conflict:not(.milestone) {
    border: 2px dashed var(--war-color-danger);
  }
  .bar.conflict.milestone .diamond {
    outline: 2px dashed var(--war-color-danger);
    outline-offset: 2px;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 16px;
    margin: 0;
    padding: 6px 8px;
    list-style: none;
    border-block-start: 1px solid var(--war-color-border);
  }
  .legend li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .swatch {
    position: relative;
    flex: none;
    box-sizing: border-box;
    inline-size: 28px;
    block-size: 14px;
    border: 1px solid var(--war-color-on-surface);
  }
  .swatch.critical {
    border: 3px double var(--war-color-on-surface);
    background: var(--war-gantt-critical-color, var(--war-color-danger));
  }
  .swatch.conflict {
    border: 2px dashed var(--war-color-danger);
  }
  .swatch .sign {
    inset-inline-start: 6px;
  }
  .swatch.selected {
    border: 0;
    font-weight: 700;
    line-height: 14px;
    text-align: center;
  }
  @media (forced-colors: active) {
    .pattern,
    .sign,
    .swatch {
      forced-color-adjust: none;
    }
    .pattern,
    .sign,
    .swatch .sign {
      --war-color-surface: Canvas;
      --war-color-on-surface: CanvasText;
    }
    .bar.conflict:not(.milestone),
    .swatch {
      border-color: CanvasText;
    }
  }
`;
