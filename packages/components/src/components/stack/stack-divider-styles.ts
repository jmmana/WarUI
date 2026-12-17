import { css } from 'lit';

/** Divider rule styles of the stack. */
export const stackDividerStyles = css`
      /* Dividers are decorative overlay lines centred in the gap. */
      .rule {
        position: absolute;
        pointer-events: none;
        --_ins-s: 0px;
        --_ins-e: 0px;
        background-color: var(
          --war-stac-divider-color,
          var(
            --war-stack-divider-color,
            var(--war-color-border-subtle, currentColor)
          )
        );
      }
      .rule[hidden] {
        display: none;
      }
      .rule.h {
        inset-inline-start: calc(var(--_start, 0px) + var(--_ins-s));
        inline-size: calc(var(--_len, 0px) - var(--_ins-s) - var(--_ins-e));
        inset-block-start: var(--_pos, 0px);
        block-size: var(--_w);
        margin-block-start: calc(var(--_w) / -2);
      }
      .rule.v {
        inset-inline-start: var(--_pos, 0px);
        inline-size: var(--_w);
        margin-inline-start: calc(var(--_w) / -2);
        inset-block-start: calc(var(--_start, 0px) + var(--_ins-s));
        block-size: calc(var(--_len, 0px) - var(--_ins-s) - var(--_ins-e));
      }
      .base[data-inset='inset'] .rule {
        --_ins-s: var(--war-stac-divider-inset, var(--war-space-lg, 1rem));
      }
      .base[data-inset='middle'] .rule {
        --_ins-s: var(--war-stac-divider-inset, var(--war-space-lg, 1rem));
        --_ins-e: var(--war-stac-divider-inset, var(--war-space-lg, 1rem));
      }
      .base[data-dstyle='dashed'] .rule,
      .base[data-dstyle='dotted'] .rule {
        background-color: transparent;
        --_c: var(
          --war-stac-divider-color,
          var(
            --war-stack-divider-color,
            var(--war-color-border-subtle, currentColor)
          )
        );
        --_seg: 6px 10px;
      }
      .base[data-dstyle='dotted'] .rule {
        --_seg: 2px 4px;
      }
      .base[data-dstyle='dashed'] .rule.h,
      .base[data-dstyle='dotted'] .rule.h {
        background-image: repeating-linear-gradient(
          to right,
          var(--_c) 0 var(--_dash, 6px),
          transparent var(--_dash, 6px) var(--_period, 10px)
        );
      }
      .base[data-dstyle='dashed'] .rule.v,
      .base[data-dstyle='dotted'] .rule.v {
        background-image: repeating-linear-gradient(
          to bottom,
          var(--_c) 0 var(--_dash, 6px),
          transparent var(--_dash, 6px) var(--_period, 10px)
        );
      }
      .base[data-dstyle='dotted'] .rule {
        --_dash: 2px;
        --_period: 4px;
      }
`;
