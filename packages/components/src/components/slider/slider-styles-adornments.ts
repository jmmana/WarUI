import { css } from 'lit';

/** Styles extracted from war-slider.ts (lines 2017-2262). */
export const sliderAdornmentsStyles = css`
      .tick-label {
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        white-space: nowrap;
      }
      .end-labels {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--war-space-sm, 8px);
        inline-size: 100%;
        font-size: var(--war-font-size-xs, 0.75rem);
        font-variant-numeric: tabular-nums;
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .min-label,
      .max-label {
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .histogram {
        inline-size: 100%;
        block-size: 36px;
        pointer-events: none;
      }
      .histogram-svg {
        display: block;
        inline-size: 100%;
        block-size: 100%;
      }
      .histogram-bar {
        fill: var(--war-color-border);
        opacity: 0.55;
      }
      .histogram-bar[data-active] {
        fill: var(--war-color-primary);
        opacity: 0.85;
      }
      .preview {
        display: flex;
        align-items: stretch;
        gap: 2px;
        inline-size: 100%;
        block-size: 36px;
        border-radius: var(--war-radius-sm, 4px);
        overflow: hidden;
        border: 1px solid var(--war-color-border);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        pointer-events: none;
      }
      .preview-item {
        flex: 1 1 0;
        min-inline-size: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
        border-inline-end: 1px solid var(--war-color-border);
        overflow: hidden;
        position: relative;
      }
      .preview-item:last-child {
        border-inline-end: none;
      }
      .preview-item[data-active] {
        background: color-mix(in srgb, var(--war-color-primary) 18%, transparent);
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .preview-img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
        display: block;
      }
      .preview-text {
        padding: 0 4px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to right,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to right,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to right,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .fill[data-gradient='accent'] {
        background: linear-gradient(
          to right,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to top,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to top,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to top,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-orientation='vertical'] .fill[data-gradient='accent'] {
        background: linear-gradient(
          to top,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='temperature'] {
        background: linear-gradient(
          to left,
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='semantic'] {
        background: linear-gradient(
          to left,
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='spectrum'] {
        background: linear-gradient(
          to left,
          var(--war-color-primary),
          var(--war-color-info),
          var(--war-color-success),
          var(--war-color-warning),
          var(--war-color-danger)
        );
      }
      .base[data-dir='rtl']:not([data-orientation='vertical']) .fill[data-gradient='accent'] {
        background: linear-gradient(
          to left,
          var(--war-color-surface-subtle, var(--war-color-border)),
          var(--war-color-primary)
        );
      }
      @media print {
        .fill {
          border: 1px solid currentColor;
        }
        .zone {
          border-inline-end: 1px dashed currentColor;
        }
      }
      .base[data-disabled] {
        opacity: 0.5;
      }
      .base[data-disabled] .track,
      .base[data-disabled] .thumb {
        cursor: not-allowed;
      }
      .base[data-readonly] .track,
      .base[data-readonly] .thumb {
        cursor: default;
      }
      .base[data-readonly] .fill {
        background: var(--war-color-text-muted, var(--_track-bg));
      }
      .base[data-readonly] .thumb {
        border-color: var(--war-color-text-muted, var(--_track-bg));
        border-style: dashed;
      }
      .stops {
        position: relative;
        display: block;
        inline-size: 100%;
        min-block-size: 1.5em;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      .stop {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        max-inline-size: 7rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
      }
      .stop[data-active] {
        color: var(--war-color-text, currentColor);
        font-weight: 600;
      }
      .reason {
        margin: 0;
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-text-muted, var(--war-color-text, currentColor));
      }
      /* SLID-A04-F02 / SLID-A08-F04: Sizes and densities */
      :host([size='sm']) {
        --_track-size: var(--war-slider-track-size, 4px);
        --_thumb-size: var(--war-slider-thumb-size, 16px);
        --war-slider-density-font: var(--war-font-size-xs, 0.75rem);
      }
`;
