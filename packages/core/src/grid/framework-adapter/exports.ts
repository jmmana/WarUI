export {
  createGridAdapter,
  diffGridProps,
  STRUCTURAL_PROPS,
  type GridAdapter,
  type GridAdapterOptions,
  type GridAdapterPatch,
  type GridAdapterProps,
  type GridAdapterStats,
} from './adapter.js';
export { type GridAdapterView } from './dom-view.js';
export {
  gridConformanceProps,
  gridConformanceRows,
  gridConformanceScenarios,
  coreGridAdapterHarness,
  getGridConformanceRowId,
  gridMarkup,
  runGridAdapterConformance,
  type GridAdapterHarness,
  type GridConformanceReport,
  type GridConformanceRow,
  type GridConformanceScenario,
  type MountedGridAdapter,
} from './conformance.js';
export { defineWarGridView, type WarGridViewElement } from './element.js';
