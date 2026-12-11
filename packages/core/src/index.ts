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
export {
  moveLayoutItem,
  resizeLayoutItem,
  type ChangeRejected,
  type CollisionConfig,
  type LayoutItem,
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
export {
  computeGeometry,
  containerHeight,
  deriveHeightForAspect,
  equalTracks,
  itemPixelRect,
  parseAspectRatio,
  parseTrack,
  parseTracks,
  pixelToCell,
  resolveGap,
  resolvePadding,
  rowsForContentHeight,
  sizeTracks,
  snapToCell,
  type AspectRounding,
  type GapOptions,
  type GridGeometry,
  type GridGeometryOptions,
  type Padding,
  type PaddingInput,
  type PixelRect,
  type TrackSpec,
} from './dashboard/grid-geometry.js';
export {
  applyConstraints,
  applyMaxRows,
  autoPlace,
  bringToFront as bringDashboardItemToFront,
  compactHorizontal,
  renderOrder,
  sendToBack,
  constrainSize,
  normalizeGridLayout,
  occupancy,
  type AutoPlaceItem,
  type ConstrainedItem,
  type ConstraintViolation,
  type MaxRowsPolicy,
  type MaxRowsResult,
  type NormalizationCorrection,
  type NormalizationResult,
  type OverflowStrategy,
  type Packing,
  type SizeConstraints,
} from './dashboard/layout-normalize.js';
export {
  layoutFacets,
  currentLayoutVersion,
  serializeLayout,
  stringifyLayout as stringifyDashboardLayout,
  validateLayoutDocument,
  restoreLayout,
  migrateLayout,
  reconcileLayout,
  diffLayouts as diffDashboardLayouts,
  isEmptyDiff,
  summarizeDiff,
  sameLayout,
  createDirtyTracker,
  resolveStorageKey,
  createMemoryStorage,
  storageAdapter,
  realTimers,
  createPersistence,
  saveRemote,
  changedIds,
  createLayoutStore,
  setBreakpointLayout,
  resetBreakpointLayout,
  createPresetStore as createDashboardPresetStore,
  exportLayoutFile,
  importLayoutFile,
} from './dashboard/layout-document.js';
export type {
  LayoutFacet,
  PanelRecord,
  LayoutDocument,
  SerializeOptions,
  SerializeResult,
  DocumentErrorCode,
  DocumentError,
  FallbackPolicy,
  RestoreResult,
  Migration,
  LayoutMigrationResult,
  ReconcileStrategy,
  ReconcileResult,
  LayoutDiff as DashboardLayoutDiff,
  StorageLike,
  PersistenceAdapter,
  Persistence,
  Timers,
  RemoteRecord,
  RemoteBackend,
  LayoutConflictStrategy,
  RemoteSaveResult,
  ChangeReason as DashboardChangeReason,
  ChangePhase,
  ChangeMeta,
  LayoutStore,
  PresetStore,
} from './dashboard/layout-document.js';
export {
  defaultBreakpoints,
  defineBreakpoints,
  resolveBreakpoint,
  createBreakpointTracker,
  type Breakpoint as DashboardBreakpoint,
} from './dashboard/breakpoints.js';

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
export {
  dashboardParsePanelAttrs,
  dashboardNormalizeDefinitions,
  dashboardCreateTypeRegistry,
  dashboardPanelOps,
  dashboardHeaderModel,
  dashboardSplitActions,
  dashboardBodyOverflow,
  dashboardChromeParts,
  dashboardRenderContent,
  dashboardLazyGate,
  dashboardLoadContent,
  dashboardRefresher,
  dashboardResizeNotifier,
  dashboardLifecycle,
  dashboardContentCache,
  dashboardGuardContent,
  dashboardPanelAria,
  dashboardSerializeDefinitions,
  dashboardRestoreDefinitions,
  dashboardNesting,
  type DashboardPanelDefinition,
  type DashboardChrome,
  type DashboardHeaderAction,
  type DashboardDefinitionIssue,
  type DashboardNormalizedPanel,
  type DashboardContentState,
  type DashboardPanelType,
} from './dashboard/panel-definitions.js';

export {
  dashboardAnnounceDrag,
  dashboardApplyBounds,
  dashboardAutoScrollSpeed,
  dashboardCanStartDrag,
  dashboardCorrectScale,
  dashboardCreateDragController,
  dashboardCreateDragEvents,
  dashboardCreateDragSession,
  dashboardCreateFrameBatcher,
  dashboardCreateHoldTracker,
  dashboardCreateReflowScheduler,
  dashboardCreateSpatialIndex,
  dashboardDefaultCancelSelector,
  dashboardDefaultDragMessages,
  dashboardDragCell,
  dashboardDragKeyAction,
  dashboardDragPreview,
  dashboardDragThresholdPassed,
  dashboardDropAnimation,
  dashboardKeyboardMove,
  dashboardLockAxis,
  dashboardMirrorDelta,
  dashboardMirrorKey,
  dashboardPanelDragPolicy,
  dashboardPlaceholderRect,
  dashboardPointerTypeAllowed,
  dashboardSnapValue,
  dashboardTouchAction,
  dashboardValidateDrop,
  type DashboardDragBounds,
  type DashboardDragEndReason,
  type DashboardDragEvent,
  type DashboardDragEventName,
  type DashboardDragMessages,
  type DashboardDragStartOptions,
  type DashboardDragState,
  type DashboardHoldState,
  type DashboardPreviewMode,
} from './dashboard/drag-policy.js';
export {
  dashboardAllResizeHandles,
  dashboardBreakpointLimits,
  dashboardClampCells,
  dashboardCompactVertical,
  dashboardCreateResizeEvents,
  dashboardCreateResizeHistory,
  dashboardCreateResizeNotifier,
  dashboardDimensionLabel,
  dashboardEnabledHandles,
  dashboardGroupResize,
  dashboardHandleHitArea,
  dashboardHandleVisibility,
  dashboardKeepAspect,
  dashboardKeyboardResize,
  dashboardNeighbourReaction,
  dashboardPixelLimitsToCells,
  dashboardResizeCancel,
  dashboardResizeDeltaToCells,
  dashboardResizeModifiers,
  dashboardResizePreview,
  dashboardResizeRect,
  dashboardResizeSnap,
  dashboardResizeTo,
  dashboardResolveHandle,
  dashboardSnapToEdges,
  type DashboardResizeHandle,
} from './dashboard/resize-policy.js';
export {
  dashboardCreateBreakpointScope,
  dashboardCreateSyncGuard,
  dashboardEditTargets,
  dashboardExportResponsive,
  dashboardFocusAfterBreakpoint,
  dashboardForcedBreakpointWidth,
  dashboardImportResponsive,
  dashboardInitialBreakpoint,
  dashboardSizeClass,
  type DashboardResponsiveState,
} from './dashboard/responsive-policy.js';
