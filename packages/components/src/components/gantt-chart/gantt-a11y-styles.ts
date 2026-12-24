/** Motion and contrast (loaded with `a11y`, `theme` or `animation`). */
import { css } from 'lit';

export const a11yStyles = css`
  .animate .bar:not(.ghost),
  .animate .after:not(.dragging),
  .animate .row,
  .animate .baseline {
    transition:
      inset-inline-start var(--motion),
      inset-block-start var(--motion),
      width var(--motion);
  }
  .animate .today {
    animation: war-gantt-pulse 2s ease-in-out infinite;
  }
  .animate .link {
    stroke-dasharray: 1;
    animation: war-gantt-draw var(--motion) ease-out;
  }
  @keyframes war-gantt-pulse {
    50% {
      opacity: 0.35;
    }
  }
  @keyframes war-gantt-draw {
    from {
      stroke-dashoffset: 1;
    }
  }
  .reduced,
  .reduced *,
  .reduced *::before,
  .reduced *::after {
    transition: none !important;
    animation: none !important;
    scroll-behavior: auto !important;
  }
  /* System colours: their contrast is the one the user chose. */
  .high-contrast {
    --war-color-surface: Canvas;
    --war-color-on-surface: CanvasText;
    --war-color-border: CanvasText;
    --war-color-primary: LinkText;
    --war-color-danger: CanvasText;
    background: Canvas;
    color: CanvasText;
  }
  .high-contrast .bar:not(.milestone) {
    border: 2px solid CanvasText;
    background: Canvas;
  }
  .high-contrast .done {
    background: LinkText;
  }
  .high-contrast .diamond {
    background: CanvasText;
  }
  .high-contrast .after small,
  .high-contrast .link {
    opacity: 1;
  }
  @media (forced-colors: active) {
    .outline-only .done {
      background: Canvas;
      border-block-end: 4px solid Highlight;
    }
    .ignore-forced {
      forced-color-adjust: none;
    }
    .ignore-forced .bar {
      background: color-mix(in srgb, var(--bar) 35%, var(--war-color-surface));
      border-color: var(--bar);
    }
    .ignore-forced .done,
    .ignore-forced .diamond {
      background: var(--bar);
    }
  }
`;
