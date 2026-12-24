import { html } from 'lit';

/** Rules of the axis options; they arrive with the `axis` part, so a plain chart never downloads them. */
export const axisStyle = html`<style>
  .axis-stripe:not([fill]) {
    fill: var(--war-linechart-grid, var(--war-color-border-subtle));
    opacity: 0.35;
  }
  .minor-grid {
    stroke: var(--war-linechart-grid, var(--war-color-border-subtle));
    stroke-dasharray: 2 4;
    opacity: 0.6;
  }
  .tick-mark:not([stroke]),
  .minor-tick:not([stroke]) {
    stroke: var(
      --war-axis-tick-color,
      var(--war-linechart-axis-line, var(--war-color-border))
    );
  }
  .tick-mark:not([stroke-width]),
  .minor-tick:not([stroke-width]) {
    stroke-width: var(--war-axis-tick-width, 1px);
  }
  .axis-error {
    color: var(--war-color-danger);
    font-size: 12px;
  }
  .minor-label {
    font-size: 10px;
    opacity: 0.8;
    fill: var(--war-linechart-axis-label, var(--war-color-on-surface));
  }
  .emphasis-label {
    font-size: 11px;
    fill: var(--war-linechart-axis-label, var(--war-color-on-surface));
  }
  .axis-title {
    unicode-bidi: plaintext;
  }
  .axis-subtitle {
    font-weight: 400;
    opacity: 0.8;
  }
  @media (forced-colors: active) {
    .tick-mark,
    .minor-tick,
    .zero-line,
    .emphasis-line {
      stroke: CanvasText;
    }
    .axis-stripe,
    .clamped-mark {
      fill: CanvasText;
    }
    .axis-stripe {
      fill-opacity: 0.15;
    }
    .axis text[style] {
      fill: CanvasText !important;
    }
  }
  .zero-line,
  .emphasis-line {
    stroke: var(--war-linechart-axis-label, var(--war-color-on-surface));
    stroke-width: 1.5;
  }
</style>`;
