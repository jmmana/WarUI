/**
 * Layout model for WarDockManager (DOCK-A01-F01..F03, issue #288).
 *
 * Framework-free and DOM-free. A layout is a plain JSON object: one `root`
 * node with nested `children`.
 *
 * Node contract:
 * - every node has a string `type` (discriminator) and may have an `id`;
 * - `type: 'split'` has `orientation` ('horizontal' | 'vertical'), `children`
 *   and `sizes` (one fraction per child, always summing to 1);
 * - `type: 'tabs'` (and `'documentArea'`) has an ordered `panes` array and an
 *   `activePaneId` that is a pane of the same group, or null when empty;
 * - unknown properties on any node are preserved.
 */
export type { DockLayout, LayoutChangeReason, LayoutWarning, LayoutChangeEvent, DockModelEventMap, DockModelOptions, DockModel } from './layout-types.js';
export { SIZE_TOLERANCE, MIN_SIZE, normalizeSizes, normalizeLayout } from './layout-normalize.js';
export { resizeDividerByKey } from './layout-resize.js';
export { createDockModel } from './layout-model.js';
