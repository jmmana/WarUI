/** The public methods of the panes and the layout. */
import type * as Pane from './features/pane.js';
import type { WarGanttPane } from './gantt-a11y-types.js';
import { GanttBase } from './gantt-base.js';
import { measureViewport } from './gantt-viewport.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export class GanttPaneMethods extends GanttBase {
  /** Closes a pane to zero width; `expandPane()` brings it back. */
  collapsePane(pane: WarGanttPane): void {
    this.useFeature<typeof Pane>('pane', (part) => {
      part.applyCollapse(this as unknown as WarGanttChart, pane);
    });
  }

  /** Opens the closed pane at the width it had. */
  expandPane(): void {
    this.useFeature<typeof Pane>('pane', (part) => {
      part.applyExpand(this as unknown as WarGanttChart);
    });
  }

  /** Measures the chart again; for when `layout.observeResize` is false. */
  refreshLayout(): void {
    measureViewport(this as unknown as WarGanttChart);
    this.requestUpdate();
  }
}
