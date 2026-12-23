import { type PropertyValues } from 'lit';
import { isAwaitingChunk } from '../chart-kit/chart-pending.js';
import { defineWarElement } from '../../base/registration.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { defineFeatures } from '../../base/features.js';
import './sankey-types.js';

import { getSankeyHost } from './sankey-host.js';
import { SankeyBaseDataProperties } from './sankey-base-data-properties.js';

/**
 * Sankey diagram: weighted flows between nodes in columns. Links come from
 * `data` as records, `[source, target, value]` triples or a tree.
 *
 * @element war-sankey-diagram
 * @fires {CustomEvent} war-item-click - A node was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a node.
 * @fires {CustomEvent} war-item-menu - Context menu of a node was requested (cancelable).
 * @fires {CustomEvent} war-link-click - A link was clicked (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A category is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-layout-change - A node was moved by hand.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown period changed.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One node.
 * @csspart link - A flow between two nodes.
 * @csspart node-label - The name of a node.
 * @csspart link-label - The value written on a link.
 * @csspart annotation - A note next to a node.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @cssprop --war-chart-color-1 - First node colour (up to 12).
 */
export class WarSankeyDiagram extends SankeyBaseDataProperties {
  constructor() {
    super();
    this.legend = 'none';
    this.height = 360;
  }

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    options: {
      props: {
        linkValues: false,
        percent: 'none',
        netFlow: false,
        rates: false,
        wrapLabels: false,
        nodeValues: false,
        annotations: undefined,
        anomalies: false,
        flow: false,
        linkColor: 'source',
        nodes: undefined,
        compareData: undefined,
        collapsed: [],
        mergeParallel: false,
        orientation: 'horizontal',
        borders: false,
        compact: false,
        draggable: false,
        labels: 'outside',
      },
      load: () => import('./features/options.js'),
    },
  });

  protected override activate(mark: WarChartMark, extend = false): void {
    const host = getSankeyHost(this);
    if (this.expandable && mark.key.startsWith('group:')) {
      this.expand(mark.key.slice(6));
      return;
    }
    host.usage.selections++;
    super.activate(mark, extend);
    if (this.traceOnSelect) this.trace(mark.key);
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getSankeyHost(this);
    super.willUpdate(changed);
    host.setGeometry();
    // No layout until the options that shape it have loaded: the old picture stays.
    if (!isAwaitingChunk(this, 1)) host.layout = host.getLayoutOf();
  }
}

defineWarElement('sankey-diagram', WarSankeyDiagram);

declare global {
  interface HTMLElementTagNameMap {
    'war-sankey-diagram': WarSankeyDiagram;
  }
}

export { type WarSankeyDiagramLinkColor, type WarSankeyDiagramOrientation, type WarSankeyDiagramLabels, type WarSankeyDiagramPercent, type WarSankeyDiagramNode, type WarSankeyDiagramLink, type WarSankeyDiagramMetric, type WarSankeyDiagramIssue, type WarSankeyDiagramUsage } from './sankey-types.js';
