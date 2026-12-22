import { defineWarElement } from '../../base/registration.js';
import { defineFeatures } from '../../base/features.js';
import { ScatterBaseAxisProperties } from './scatter-base-axis-properties.js';
import { ScatterBaseOverlayProperties } from './scatter-base-overlay-properties.js';

export type { WarScatterShape, WarScatterSeries, WarScatterReference, WarScatterAnnotation, WarScatterView, WarScatterStats, Frame } from './scatter-types.js';

/**
 * Scatter and bubble chart with linear, log, power, time and category axes.
 *
 * @element war-scatter-chart
 * @fires {CustomEvent} war-item-click - A point was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a point.
 * @fires {CustomEvent} war-item-menu - Context menu of a point was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A series is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-view-change - The zoomed or panned domain changed.
 * @fires {CustomEvent} war-point-change - A point was moved by the user.
 * @fires {CustomEvent} war-data-warning - Points without usable coordinates were skipped.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One point.
 * @csspart axis - An axis with its ticks.
 * @csspart reference - A reference line.
 * @csspart trend - A trend line.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First series colour (up to 12).
 * @cssprop --war-chart-grid-color - Grid and axis colour.
 */
export class WarScatterChart extends ScatterBaseOverlayProperties {
  static override properties = {
    ...ScatterBaseAxisProperties.properties,
    ...ScatterBaseOverlayProperties.properties,
  };

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    zoomable: {
      props: { zoomable: false, brush: '', editablePoints: false, crosshair: false },
      load: () => import('./features/zoomable.js'),
    },
    density: {
      props: { heatCells: 0, marginals: false },
      load: () => import('./features/density.js'),
    },
    overlays: {
      props: {
        compareData: undefined,
        annotations: undefined,
        crosshair: false,
      },
      load: () => import('./features/overlays.js'),
    },
  });

  constructor() {
    super();
    this.height = 300;
  }
}

defineWarElement('scatter-chart', WarScatterChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-scatter-chart': WarScatterChart;
  }
}
