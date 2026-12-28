/**
 * The forwarded methods again, as an interface merged into a class of the
 * chain, so the element counts as implementing the `abstract` ones.
 */
import type { WarGanttPane } from './gantt-a11y-types.js';
import { GanttLayoutApi } from './gantt-layout-api.js';
import type {
  WarGanttLayoutMetrics,
  WarGanttLayoutState,
  WarGanttScrollOptions,
  WarGanttScrollResult,
  WarGanttScrollState,
} from './gantt-layout-types.js';

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- see above
export abstract class GanttLayoutForwarded extends GanttLayoutApi {}

// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging -- see above
export interface GanttLayoutForwarded {
  collapsePane(pane: WarGanttPane): void;
  expandPane(): void;
  refreshLayout(): Promise<void>;
  suspendLayout(): void;
  resumeLayout(): void;
  getLayoutMetrics(): Partial<WarGanttLayoutMetrics>;
  getLayoutState(): WarGanttLayoutState;
  setLayoutState(state: WarGanttLayoutState): Promise<boolean>;
  getScrollState(): Partial<WarGanttScrollState>;
  setScrollState(
    state: Partial<WarGanttScrollState>,
  ): Promise<WarGanttScrollResult>;
  scrollToRow(
    index: number,
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
  scrollToDate(
    date: string | Date,
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
  scrollToToday(options?: WarGanttScrollOptions): Promise<WarGanttScrollResult>;
  scrollToTask(
    id: string,
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
}
