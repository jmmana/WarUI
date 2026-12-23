export type { TabState } from './tabs-state.js';
export { formatBadge, setPaneBadge, setPaneDirty, getTabState, setTabState } from './tabs-state.js';
export type { CloseResult, CloseScope } from './tabs-pane-ops.js';
export { closePaneGuarded, setPanePinned, reorderPane, closePanes, contextMenuItems } from './tabs-pane-ops.js';
export type { ActivationEvent } from './tabs-activation.js';
export { createActivationHistory, createMruSwitcher, activatePaneCancelable } from './tabs-activation.js';
