import { css, type PropertyValues } from 'lit';
import type * as Drag from './features/drag.js';
import { defineWarElement } from '../../base/registration.js';
import { WarChartElement } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { defineFeatures } from '../../base/features.js';
import { type WarSankeyDiagramLinkColor, type WarSankeyDiagramOrientation, type WarSankeyDiagramLabels, type WarSankeyDiagramPercent, type WarSankeyDiagramNode, type WarSankeyDiagramLink, type WarSankeyDiagramMetric, type WarSankeyDiagramIssue, type WarSankeyDiagramUsage } from './sankey-types.js';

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

  static override styles = [
    ...WarChartElement.styles,
    css`
      @keyframes war-sankey-flow {
        to {
          stroke-dashoffset: -28;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .link.flow {
          animation: none !important;
        }
      }
    `,
  ];


  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    drag: {
      props: { draggable: false },
      load: () => import('./features/drag.js'),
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
    host.geometryFor();
    host.layout = host.layoutOf();
  }
}

defineWarElement('sankey-diagram', WarSankeyDiagram);

declare global {
  interface HTMLElementTagNameMap {
    'war-sankey-diagram': WarSankeyDiagram;
  }
}

export { type WarSankeyDiagramLinkColor, type WarSankeyDiagramOrientation, type WarSankeyDiagramLabels, type WarSankeyDiagramPercent, type WarSankeyDiagramNode, type WarSankeyDiagramLink, type WarSankeyDiagramMetric, type WarSankeyDiagramIssue, type WarSankeyDiagramUsage } from './sankey-types.js';
