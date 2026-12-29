/** The focus ring, the maximized panel and the panel menu of the keyboard rules. */
export const DASHBOARD_KEYBOARD_STYLES = `
.tile, .tile button, .grid {
  --_ring: max(2px, var(--war-dash-focus-width, 2px));
}
.tile { scroll-margin: calc(var(--war-dash-focus-offset, 2px) + 6px); }
.tile:focus-visible, .tile button:focus-visible, .grid:focus-visible,
:host([data-focus-mode='always']) .tile:focus {
  outline: var(--_ring) var(--war-dash-focus-style, solid) var(--war-dash-focus-color);
  outline-offset: var(--war-dash-focus-offset, 2px);
  box-shadow: 0 0 0 var(--war-dash-focus-offset, 2px) var(--war-dash-tile-bg, Canvas);
}
:host(:not([data-focus-mode='always'])) .tile:focus-within:not(:focus-visible):not([data-focus-visible]) {
  outline-color: transparent;
}
.tile[data-edge] { outline-offset: calc(-1 * var(--_ring)) !important; }
@media (forced-colors: active) {
  .tile:focus-visible, .tile button:focus-visible { outline-color: Highlight !important; }
}
.tile[data-maximized] {
  inset: 0 !important;
  width: 100% !important;
  height: 100% !important;
  transform: none !important;
  translate: none !important;
  z-index: 1000;
  background: var(--war-dash-tile-bg, Canvas);
}
.tile[data-maximized='overlay'] { position: fixed !important; }
.war-dash__restore { position: absolute; inset-block-start: 4px; inset-inline-end: 4px; }
.war-dash__menu {
  position: fixed;
  z-index: 1001;
  display: flex;
  flex-direction: column;
  padding: 4px;
  background: Canvas;
  color: CanvasText;
  border: 1px solid;
}
.war-dash__menu [aria-disabled='true'] { opacity: 0.5; }
`;
