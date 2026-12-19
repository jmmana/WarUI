import { defineWarElement } from '../../base/registration.js';
import { defineFeatures } from '../../base/features.js';
import type { WarHeatmapTileLoader, WarHeatmapVariant, WarHeatmapScale, WarHeatmapPalette, WarHeatmapShape, WarHeatmapLine, WarHeatmapRule, WarHeatmapNote, WarHeatmapGroup, WarHeatmapCellContext, WarHeatmapView } from './heatmap-types.js';
import { HeatmapBaseDataProperties } from './heatmap-base-data-properties.js';
import { HeatmapBaseViewProperties } from './heatmap-base-view-properties.js';

export type { WarHeatmapTileLoader, WarHeatmapVariant, WarHeatmapScale, WarHeatmapPalette, WarHeatmapShape, WarHeatmapLine, WarHeatmapRule, WarHeatmapNote, WarHeatmapGroup, WarHeatmapCellContext, WarHeatmapView } from './heatmap-types.js';

/**
 * Heatmap: a grid of coloured cells from a matrix, flat records, dates or
 * points. Missing cells are never counted as zero.
 *
 * @element war-heatmap
 * @fires {CustomEvent} war-item-click - A cell was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a cell.
 * @fires {CustomEvent} war-item-menu - Context menu of a cell (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-drill - A cell was opened or closed.
 * @fires {CustomEvent} war-sort-change - Rows or columns were reordered.
 * @fires {CustomEvent} war-range-change - The shown value range changed.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One cell.
 * @csspart cell-label - The value inside a cell.
 * @csspart axis - Row and column labels.
 * @csspart scale - The colour legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-heatmap-low - Colour of the lowest value.
 * @cssprop --war-heatmap-high - Colour of the highest value.
 */
export class WarHeatmap extends HeatmapBaseViewProperties {
  static override properties = {
    ...HeatmapBaseDataProperties.properties,
    ...HeatmapBaseViewProperties.properties,
  };

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    cluster: {
      props: { cluster: '' },
      load: () => import('./features/cluster.js'),
    },
  });

  constructor() {
    super();
    this.legend = 'none';
  }
}

defineWarElement('heatmap', WarHeatmap);

declare global {
  interface HTMLElementTagNameMap {
    'war-heatmap': WarHeatmap;
  }
}
