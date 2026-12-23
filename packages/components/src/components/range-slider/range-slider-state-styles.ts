import { css } from 'lit';

export const rangeSliderStateStyles = css`
  .base[data-disabled] {
    opacity: 0.55;
  }
  .base[data-disabled] .track,
  .base[data-disabled] .thumb {
    cursor: not-allowed;
  }
  .base[data-readonly] .thumb {
    border-style: dashed;
    cursor: default;
  }
  .base[data-invalid] .track {
    outline: 2px solid var(--war-color-danger, var(--_theme-danger));
  }

  /* Vertical */
  .base[data-orientation='vertical'] .track-box {
    display: flex;
    justify-content: center;
    block-size: var(--war-range-slider-height, 12rem);
  }
  .base[data-orientation='vertical'] .track {
    inline-size: var(--_rail);
    block-size: 100%;
    touch-action: var(--war-range-slider-touch-action, pan-x);
  }
  .base[data-orientation='vertical'] :is(.fill, .segment, .zone, .marker) {
    inset-block: auto;
    inset-inline: 0;
    inset-block-end: var(--s);
    inline-size: auto;
    block-size: var(--w, 0);
  }
  .base[data-orientation='vertical'] .marker {
    inset-inline: -0.35rem;
    block-size: 2px;
  }
  .base[data-orientation='vertical'] .thumb {
    inset-inline-start: 50%;
    inset-block-start: auto;
    inset-block-end: var(--s);
    margin-block: 0 calc(var(--_thumb) / -2);
  }
  .base[data-orientation='vertical'] .bubble {
    inset-block-end: 0;
    inset-inline-start: calc(100% + 0.5rem);
    transform: none;
  }

  .base[data-motion='reduce'] * {
    transition: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .base:not([data-motion='full']) * {
      transition: none !important;
    }
  }
  .base[data-forced='active'] .track {
    border: 1px solid CanvasText;
    background: Canvas;
  }
  .base[data-forced='active'] :is(.fill, .segment) {
    background: Highlight;
  }
  .base[data-forced='active'] .thumb {
    border-color: CanvasText;
    background: ButtonFace;
  }
  @media (forced-colors: active) {
    .track {
      border: 1px solid CanvasText;
    }
    .fill,
    .segment {
      background: Highlight;
    }
    .thumb {
      border-color: CanvasText;
      background: ButtonFace;
    }
  }
  @media print {
    .base .interactive {
      display: none;
    }
    .base .static {
      display: block;
    }
  }
`;
