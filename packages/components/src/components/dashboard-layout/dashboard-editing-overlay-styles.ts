/**
 * Styles of the grid overlay. Rows are a repeating background, so a tall
 * dashboard adds no nodes. The ink is 60% of the text colour: above 3:1 on
 * the light and the dark theme.
 */
export const styles = `
.war-cells {
  --_ink: var(--war-dash-overlay-color, color-mix(in srgb, currentcolor 60%, transparent));
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}
.war-cells[data-drag-only]:not([data-dragging]) { opacity: 0; }
.war-cells > i {
  position: absolute;
  background-repeat: repeat-y;
  background-size: 100% var(--_pitch);
}
.war-cells[data-look='lines'] > i {
  background-image:
    linear-gradient(var(--_ink) 0 1px, transparent 1px calc(var(--_row) - 1px), var(--_ink) calc(var(--_row) - 1px) var(--_row), transparent var(--_row)),
    linear-gradient(90deg, var(--_ink) 1px, transparent 1px calc(100% - 1px), var(--_ink) calc(100% - 1px));
  background-size: 100% var(--_pitch), 100% var(--_pitch);
}
.war-cells[data-look='dots'] > i {
  background-image:
    radial-gradient(circle at 2px 2px, var(--_ink) 2px, transparent 2.5px),
    radial-gradient(circle at calc(100% - 2px) 2px, var(--_ink) 2px, transparent 2.5px),
    radial-gradient(circle at 2px calc(var(--_row) - 2px), var(--_ink) 2px, transparent 2.5px),
    radial-gradient(circle at calc(100% - 2px) calc(var(--_row) - 2px), var(--_ink) 2px, transparent 2.5px);
  background-size: 100% var(--_pitch);
}
.war-cells[data-look='cells'] > i {
  background-image: linear-gradient(color-mix(in srgb, currentcolor 12%, transparent) 0 var(--_row), transparent var(--_row));
  outline: 1px solid var(--_ink);
}
@media (prefers-reduced-motion: reduce) {
  .war-cells { transition: none; }
}
@media (forced-colors: active) {
  .war-cells { --_ink: CanvasText; forced-color-adjust: none; }
}
`;
