import { css } from 'lit';

/** Speed preview; adopted when the feature downloads. */
export const speedPreviewStyles = css`
  .speed-preview {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    font-size: var(--war-font-size-xs, 0.75rem);
  }

  .speed-dot {
    display: inline-block;
    inline-size: 8px;
    block-size: 8px;
    border-radius: var(--war-radius-full, 9999px);
    background: var(--war-color-primary);
    animation: war-slider-pulse var(--_speed-dur, 1s) ease-in-out infinite;
  }

  .speed-preview[data-paused] .speed-dot,
  .speed-preview[data-reduced-motion] .speed-dot {
    animation: none;
    opacity: 0.6;
  }
`;
