export { createRenderBudget, getReduceLargeData as reduceLargeData, createIncrementalUpdater, applyShared as observeShared, getSharedObserverCount as sharedObserverCount, getWatchContainer as watchContainer } from './backdrop-observers.js';
export { loadLazyFeature, createErrorBoundary, getClassifyBackdropData as classifyBackdropData, createBackdropFakeClock, formatFixed, BACKDROP_REFERENCE_STATES, createDiagnostics } from './backdrop-diagnostics.js';
export type { BackdropReduced, BackdropDiff } from './backdrop-observers.js';
export type { BackdropDataState } from './backdrop-diagnostics.js';
