export {
  DEFAULT_RENDER_BUDGET_MS,
  createPerfTracker,
  resolveRenderBudget as normalizeRenderBudget,
  updateRenderSample as recordRenderSample,
  createPerfMetrics as snapshotPerfMetrics,
} from './text-area-reliability-perf.js';
export type {
  WarTextAreaPerfMetrics,
  WarTextAreaPerfTracker,
} from './text-area-reliability-perf.js';
export {
  DEFAULT_LARGE_DATA_THRESHOLD,
  resolveSamplingMode as normalizeSamplingMode,
  getLargeTextSummary, getLargeTextSummary as summarizeLargeText,
  getWindowLineSlice as windowLineSlice,
} from './text-area-reliability-large-data.js';
export type {
  WarTextAreaSamplingMode,
  WarTextAreaLargeDataSummary,
} from './text-area-reliability-large-data.js';
export {
  computeIncrementalDiff,
  applyIncrementalPatch,
} from './text-area-reliability-incremental.js';
export type {
  WarTextAreaIncrementalUpdate,
  WarTextAreaIncrementalDiff,
} from './text-area-reliability-incremental.js';
export {
  getObserveSharedResize as observeSharedResize,
  getObserveSharedIntersection as observeSharedIntersection,
  getSharedNumberFormatter,
  getSharedPluralRules,
  getSharedObserverStats,
} from './text-area-reliability-shared-observers.js';
export type { WarTextAreaSharedObserverStats } from './text-area-reliability-shared-observers.js';
export {
  loadTextAreaFeatureModule,
  formatBoundaryError,
  resolveTextAreaValueInput as sanitizeTextAreaValueInput,
  resolveNumericConstraint as sanitizeNumericConstraint,
} from './text-area-reliability-boundary.js';
export type {
  WarTextAreaLazyFeature,
  WarTextAreaLazyFeatureStatus,
  WarTextAreaErrorBoundaryState,
} from './text-area-reliability-boundary.js';
export {
  DEFAULT_COMPACT_WIDTH_PX,
  DEFAULT_MEDIUM_WIDTH_PX,
  resolveResizeMode as normalizeResizeMode,
  parseMinSizeConstraint,
  resolveContainerTier,
} from './text-area-reliability-sizing.js';
export type {
  WarTextAreaResizeMode,
  WarTextAreaContainerTier,
  WarTextAreaContainerSize,
} from './text-area-reliability-sizing.js';
export {
  MAX_EVENT_LOG_ENTRIES,
  WAR_TEXT_AREA_ENGINE_NOTES,
  WAR_TEXT_AREA_REFERENCE_STATES,
} from './text-area-reliability-diagnostics.js';
export type {
  WarTextAreaEventLogEntry,
  WarTextAreaReferenceStateSpec,
  WarTextAreaDiagnosticSeed,
  WarTextAreaDiagnosticsReport,
} from './text-area-reliability-diagnostics.js';
