import { css } from 'lit';

/** Host display, sizing and base container styles of the stack. */
export const stackHostStyles = css`
      :host {
        display: flex;
        flex-direction: column;
        font-family: var(
          --war-stac-font-family,
          var(--war-font-family, system-ui),
          -apple-system,
          'Segoe UI',
          Roboto,
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans Devanagari',
          'Hiragino Sans',
          'Yu Gothic',
          'Noto Sans CJK JP',
          'Malgun Gothic',
          'Microsoft YaHei',
          'PingFang SC',
          sans-serif
        );
        line-height: var(--war-stack-line-height, 1.5);
      }
      :host([inline]) {
        display: inline-flex;
        vertical-align: middle;
        max-inline-size: 100%;
      }
      :host([full-width]) {
        inline-size: 100%;
      }
      :host([grow]) {
        flex: 1 1 auto;
        min-inline-size: 0;
        min-block-size: 0;
      }
      :host([hidden]) {
        display: none;
      }
      .base {
        display: flex;
        flex: 1 1 auto;
        min-inline-size: 0;
        min-block-size: 0;
        max-inline-size: 100%;
        box-sizing: border-box;
        overflow-wrap: anywhere;
        scroll-padding-block: var(--war-stack-sticky-offset, 0px);
      }
`;
