export {
  createDockModel,
  type DockModel,
  type DockModelOptions,
} from './model.js';
export { normalizeLayout, type NormalizeResult } from './normalize.js';
export { dividerBounds, normalizeSizes, resizePair } from './sizes.js';
export {
  DOCK_LAYOUT_VERSION,
  DOCK_MIN_SIZE,
  DockLayoutError,
  type DockChangeEvent,
  type DockChangeReason,
  type DockLayout,
  type DockNode,
  type DockOrientation,
  type DockPane,
  type DockSplitNode,
  type DockTabsNode,
  type DockWarning,
  type DockWarningCode,
} from './types.js';