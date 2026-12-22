/**
 * Token-driven motion utilities, published as `@warlockcode/warui-themes/motion.css`.
 * Durations and easings come from `tokens.css`; reduced motion turns them off.
 */
export const motionCss = `.war-page-enter {
  animation: war-page-enter var(--war-duration-normal, 200ms)
    var(--war-easing-enter, ease-out);
}
.war-emphasis-enter {
  animation: war-emphasis-enter var(--war-duration-slow, 320ms)
    var(--war-easing-enter, ease-out);
}
.war-shimmer,
.war-skeleton {
  background-color: var(--war-color-surface, Canvas);
  background-image: linear-gradient(
    90deg,
    color-mix(in srgb, var(--war-color-on-surface, CanvasText) 8%, transparent)
      25%,
    color-mix(in srgb, var(--war-color-on-surface, CanvasText) 18%, transparent)
      50%,
    color-mix(in srgb, var(--war-color-on-surface, CanvasText) 8%, transparent)
      75%
  );
  background-size: 200% 100%;
  animation: war-shimmer var(--war-duration-shimmer, 1.4s) linear infinite;
}
.war-skeleton {
  display: block;
  min-block-size: 1em;
  border-radius: var(--war-radius-sm, 0.25rem);
}
.war-pulse {
  animation: war-pulse var(--war-duration-pulse, 1.6s) ease-in-out infinite;
}
@keyframes war-page-enter {
  from {
    opacity: 0;
    transform: translateY(0.25rem);
  }
}
@keyframes war-emphasis-enter {
  from {
    opacity: 0;
    transform: translateY(0.375rem) scale(0.95);
  }
}
@keyframes war-shimmer {
  from {
    background-position: 100% 0;
  }
  to {
    background-position: -100% 0;
  }
}
@keyframes war-pulse {
  50% {
    opacity: 0.5;
  }
}
@media (prefers-reduced-motion: reduce) {
  .war-page-enter,
  .war-emphasis-enter,
  .war-shimmer,
  .war-skeleton,
  .war-pulse {
    animation: none;
  }
}
`;
