import { css } from 'lit';

export const ratingStylesBase = css`
      :host {
        display: inline-flex;
        max-inline-size: 100%;
        vertical-align: middle;
        --war-rating-size: 24px;
      }
      :host([hidden]) {
        display: none;
      }
      :host([data-war-test-mode]) {
        --war-rating-transition-duration: 0ms;
        --war-rating-duration: 0ms;
      }
      .base {
        font-family:
          var(--war-rati-font-family, var(--war-font-family, system-ui)),
          -apple-system,
          'Segoe UI',
          Roboto,
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans Devanagari',
          'Noto Sans JP',
          'Noto Sans KR',
          'Noto Sans SC',
          'Noto Sans TC',
          'Hiragino Sans',
          'Yu Gothic',
          'Malgun Gothic',
          'Microsoft YaHei',
          'PingFang SC',
          'Nirmala UI',
          'Segoe UI Historic',
          Arial,
          sans-serif;
        --_active: var(
          --war-rati-active-color,
          var(
            --war-rating-active-color,
            var(--war-rating-active, var(--war-color-primary, Highlight))
          )
        );
        --_inactive: var(
          --war-rati-inactive-color,
          var(
            --war-rating-inactive-color,
            var(--war-rating-inactive, var(--war-color-border, GrayText))
          )
        );
        --_hover: var(
          --war-rati-hover-color,
          var(--war-rating-hover-color, var(--_active))
        );
        --_item-gap: var(--war-rati-gap, 2px);
        --war-rating-size: var(--war-rati-size, 24px);
        display: flex;
        align-items: center;
        gap: var(--war-space-xs, 4px);
        min-inline-size: 0;
        max-inline-size: 100%;
        border-radius: var(--war-radius-sm, 4px);
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .base:focus-visible {
        outline: 2px solid
          var(
            --war-rati-focus-ring,
            var(
              --war-rating-focus-ring,
              var(--war-color-focus, var(--war-color-primary, Highlight))
            )
          );
        outline-offset: 2px;
      }
      .base:focus:not(:focus-visible) {
        outline: none;
      }
      .base[data-density='compact'] {
        --_item-gap: var(--war-rati-gap, 0px);
        gap: var(--war-space-2xs, 2px);
      }
      .base[data-density='spacious'] {
        --_item-gap: var(--war-rati-gap, 6px);
        gap: var(--war-space-sm, 8px);
      }
      :host([data-war-theme='high-contrast']) .base:focus-visible {
        outline-width: 4px;
      }
      :host([data-war-theme='high-contrast']) .item {
        color: var(--war-color-text, CanvasText);
      }
      :host([data-war-theme='high-contrast']) .on {
        color: var(--_active);
      }
`;
