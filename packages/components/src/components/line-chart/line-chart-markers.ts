/** Marker helpers for `war-line-chart`: the old public path of what now lives by purpose. */
export {
  type LineMarkerStyle,
  type LineMarkerContext,
  type LineMarkerRender,
  type LineMarkerPos,
  type RenderMarkerInput,
  getPointKey as lineChartPointKey,
} from './line-chart-marker-core.js';
export {
  LINE_CHART_HC_SHAPES,
  getPointMarker as lineChartPointMarker,
  getMergedMarker as lineChartMergeMarker,
  renderMarker as lineChartRenderMarker,
} from './line-chart-marker-options.js';
export { getNearestMarker as lineChartNearest } from './parts/pointer-handlers.js';
export {
  lineChartDrawMarkers,
  lineChartResolveColor,
} from './line-chart-marker-canvas.js';
