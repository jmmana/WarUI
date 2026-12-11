export { VERSION } from './version.js';
export {
  createVirtualizer,
  VirtualAxis,
  type Alignment,
  type AxisOptions,
  type IndexRange,
} from './virtualizer/index.js';
export * from './i18n/index.js';
export * from './listbox/index.js';
export * from './datetime/index.js';
export * from './diagram/index.js';







export {
  closeDocument,
  DockLayoutError,
  getDocuments,
  getPanes,
  openDocument,
  type DockNode,
  type DockPane,
  type DocumentDescriptor,
  type PaneKind,
} from './dock/document-area.js';
export {
  createDockModel,
  MIN_SIZE,
  normalizeLayout,
  normalizeSizes,
  resizeDividerByKey,
  SIZE_TOLERANCE,
  type DockLayout,
  type DockModel,
  type DockModelEventMap,
  type DockModelOptions,
  type LayoutChangeEvent,
  type LayoutChangeReason,
  type LayoutWarning,
} from './dock/layout.js';
export type {
  ChangeRejected,
  CollisionConfig,
  LayoutItem,
} from './dashboard/collision-modes.js';
export {
  compareIds,
  engineVersion,
  layoutHash,
  resolveLayout,
} from './dashboard/layout-resolve.js';
export {
  reflowLayout,
  reflowStrategies,
  type ColumnsChange,
  type ReflowStrategy,
} from './dashboard/layout-reflow.js';
export {
  createLayoutEngine,
  layoutErrorCodes,
  validateLayout,
  type LayoutApplyResult,
  type LayoutEngine,
  type LayoutEngineOptions,
  type LayoutErrorCode,
  type LayoutOperation,
  type LayoutValidation,
  type LayoutValidationError,
} from './dashboard/layout-engine.js';
export * from './grid.generated.js';

export * from './dock/floating.js';
export * from './dock/lookup.js';
export * from './dock/content.js';
export * from './dock/constraints.js';
export * from './dock/snapshot.js';
export * from './dock/changes.js';
export * from './dock/storage.js';
export * from './dock/validate.js';
export * from './dock/migrate.js';
export * from './dock/subtree.js';
export * from './dock/restore.js';
export * from './dock/presets.js';
export * from './dock/diff.js';
export { clone as cloneLayout } from './dock/tree.js';
export * from './dock/splits.js';
export * from './dock/tabs.js';
export * as codeView from './code-view/index.js';
export * from './dock/docking.js';
