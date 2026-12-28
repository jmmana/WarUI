/**
 * The public methods of the layout. Only their names are in the first load:
 * the code is in the pane part.
 */
import type * as Pane from './features/pane.js';
import type { WarGanttPane, WarGanttPaneMode } from './gantt-a11y-types.js';
import { GanttBase } from './gantt-base.js';
import type {
  WarGanttLayoutMetrics,
  WarGanttLayoutState,
  WarGanttScrollOptions,
  WarGanttScrollResult,
  WarGanttScrollState,
} from './gantt-layout-types.js';

export abstract class GanttLayoutApi extends GanttBase {
  /** @internal A pane mode from a breakpoint or a kept layout. */
  declare paneChoice?: WarGanttPaneMode;
  /** Closes a pane to zero width; `expandPane()` brings it back. */
  abstract collapsePane(pane: WarGanttPane): void;
  /** Opens the closed pane at the width it had. */
  abstract expandPane(): void;
  /**
   * Measures and draws again; resolves once drawn. Called while suspended it
   * resolves after `resumeLayout()`, as the scroll methods do: an `await`
   * between suspend and resume never ends.
   */
  abstract refreshLayout(): Promise<void>;
  /**
   * Holds drawing until `resumeLayout()`; calls nest. Do not `await`
   * `refreshLayout()` or a scroll method before resuming.
   */
  abstract suspendLayout(): void;
  /** Draws what waited, once every `suspendLayout()` is matched. */
  abstract resumeLayout(): void;
  /** The measured sizes of the chart; empty before it is drawn. */
  abstract getLayoutMetrics(): Partial<WarGanttLayoutMetrics>;
  /** The layout as plain data to keep. */
  abstract getLayoutState(): WarGanttLayoutState;
  /** Applies a kept layout; false when it is not one. */
  abstract setLayoutState(state: WarGanttLayoutState): Promise<boolean>;
  /** The scroll of both panes. */
  abstract getScrollState(): Partial<WarGanttScrollState>;
  /** Scrolls back to what `getScrollState()` gave. */
  abstract setScrollState(
    state: Partial<WarGanttScrollState>,
  ): Promise<WarGanttScrollResult>;
  /**
   * Scrolls to a row by its place among the rows shown. While suspended it,
   * like every scroll method, resolves after `resumeLayout()`.
   */
  abstract scrollToRow(
    index: number,
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
  /** Scrolls the timeline to a date (`YYYY-MM-DD`). */
  abstract scrollToDate(
    date: string | Date,
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
  /** Scrolls the timeline to today. */
  abstract scrollToToday(
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
  /** Opens the parents of a task and scrolls to it. */
  abstract scrollToTask(
    id: string,
    options?: WarGanttScrollOptions,
  ): Promise<WarGanttScrollResult>;
}

/** What the methods that answer at once give before the code is here. */
const EMPTY: Record<string, object> = {
  getLayoutState: { version: 1 },
  getScrollState: {},
  getLayoutMetrics: {},
};

for (const name of 'collapsePane expandPane refreshLayout suspendLayout resumeLayout getLayoutMetrics getLayoutState setLayoutState getScrollState setScrollState scrollToRow scrollToDate scrollToToday scrollToTask'.split(
  ' ',
))
  Object.defineProperty(GanttLayoutApi.prototype, name, {
    configurable: true,
    writable: true,
    value(this: GanttLayoutApi, ...args: unknown[]) {
      const call = (part: typeof Pane) =>
        part.handleLayoutCall(this, name, args);
      const part = this.feature<typeof Pane>('pane');
      if (part) return call(part);
      const later = this.loadPart<typeof Pane>('pane').then(
        (loaded) => loaded && call(loaded),
      );
      return EMPTY[name] ?? later;
    },
  });
