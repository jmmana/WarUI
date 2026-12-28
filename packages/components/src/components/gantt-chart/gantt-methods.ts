/** The public methods of the chart: outline, zoom, scroll and scheduling. */
import type * as Schedule from './features/schedule.js';
import type * as Zoom from './features/zoom.js';
import type * as Links from './features/links.js';
import { formatLink } from './gantt-link-format.js';
import type {
  WarGanttChain,
  WarGanttLink,
  WarGanttLinkChanges,
  WarGanttLinkOptions,
  WarGanttPredecessorText,
  WarGanttValidation,
  WarGanttViolation,
} from './gantt-types.js';
import type * as TableView from './features/table-view.js';
import type { WarGanttViewMode } from './gantt-view-types.js';
import { GanttBase } from './gantt-base.js';
import { getCriticalTask } from './gantt-critical.js';
import type {
  WarGanttCriticalTask,
  WarGanttScheduleDetail,
  WarGanttVisibleRange,
} from './gantt-option-types.js';
import { computeVisibleRange } from './gantt-scroll.js';
import { getData } from './gantt-state.js';
import {
  applyScrollDate,
  applyScrollRow,
  measureViewport,
} from './gantt-viewport.js';
import { getNextLevel } from './gantt-zoom-next.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export class GanttMethods extends GanttBase {
  /** @internal */
  get self(): WarGanttChart {
    return this as unknown as WarGanttChart;
  }

  /** Dependencies that are not drawn: unknown tasks, repeats and circles. */
  get rejectedDependencies() {
    return this.dependencies.filter((dependency) =>
      this.feature<typeof Links>('links')?.isRejected(this.self, dependency),
    );
  }

  /** Selects a link and scrolls to it; `''` clears. False for an unknown id. */
  selectLink(id: string): boolean {
    return this.#links?.applySelection(this.self, id) ?? false;
  }

  get #links(): typeof Links | undefined {
    return this.feature<typeof Links>('links');
  }

  /** Selects a link, scrolls to it and gives the chart the focus. */
  focusLink(id: string): boolean {
    return this.#links?.applyLinkFocus(this.self, id) ?? false;
  }

  /** Opens the form of a link's type and lag. False when it cannot be edited. */
  openLinkEditor(id: string): boolean {
    return this.#links?.applyLinkEditor(this.self, id) ?? false;
  }

  /** @internal A validation asked for before the links code arrived. */
  isValidationDue?: boolean;

  /**
   * Lists the loops of the dependencies and marks their connectors, once the
   * chart is ready. Before that the answer is empty, and the loops are marked
   * and told to `onDependencyIssues` as soon as it is.
   */
  validateDependencies(): WarGanttValidation {
    const found = this.#links?.applyValidation(this.self);
    this.isValidationDue = !found;
    return found ?? { cycles: [], isTruncated: false };
  }

  /** The links whose successor starts or finishes too early, and by how much. */
  getViolations(): WarGanttViolation[] {
    return this.#links?.getViolations(this.self) ?? [];
  }

  /** What a task depends on or what depends on it, nearest first. */
  getDependencyChain(
    id: string,
    direction?: 'upstream' | 'downstream' | 'both',
  ): WarGanttChain {
    const found = this.#links?.getChain(this.self, id, direction);
    return found ?? { tasks: [], links: [] };
  }

  /** Scrolls to the task at one end of a link and focuses it. */
  scrollToLinkEndpoint(
    id: string,
    end: 'source' | 'target' = 'target',
  ): boolean {
    return this.#links?.applyEndpointScroll(this.self, id, end) ?? false;
  }

  /** Reads `3FS+2d, 5SS` as links to a task, once the chart is ready. */
  parsePredecessors(text: string, id: string): WarGanttPredecessorText {
    const found = this.#links?.parseNotation(this.self, text, id);
    return found ?? { links: [], errors: [] };
  }

  /** The predecessors of a task as text, once the chart is ready. */
  formatPredecessors(id: string): string {
    return this.#links?.formatNotation(this.self, id) ?? '';
  }

  /** Removes a link by id, once the chart is ready. False when it stays. */
  removeLink(id: string, options?: WarGanttLinkOptions): boolean {
    return this.#links?.applyLinkRemoval(this.self, id, options) ?? false;
  }

  /** Adds a link once the chart is ready. False when it is refused. */
  addLink(link: WarGanttLink, options?: WarGanttLinkOptions): boolean {
    return this.#links?.applyLinkAddition(this.self, link, options) ?? false;
  }

  /** Gives a link a new type, lag or unit. False when it stays as it was. */
  updateLink(
    id: string,
    changes: WarGanttLinkChanges,
    options?: WarGanttLinkOptions,
  ): boolean {
    const links = this.#links;
    return links?.applyLinkUpdate(this.self, id, changes, options) ?? false;
  }

  /** Every dependency under the names `source` and `target`. */
  getLinks(): WarGanttLink[] {
    return this.dependencies.map(formatLink);
  }

  /** The links that end at a task and those that start at it. */
  getLinksForTask(id: string): {
    incoming: WarGanttLink[];
    outgoing: WarGanttLink[];
  } {
    const links = this.getLinks();
    return {
      incoming: links.filter((link) => String(link.target) === id),
      outgoing: links.filter((link) => String(link.source) === id),
    };
  }

  /** Runs several link changes as one drawing and one step of undo. */
  batchLinks(run: () => void): void {
    const links = this.#links;
    if (links) links.applyBatch(this.self, run);
    else run();
  }

  /** Undoes the last change of the user or of the link methods. */
  undo(options?: WarGanttLinkOptions): boolean {
    return this.#links?.applyStep(this.self, 'undo', options) ?? false;
  }

  /** Does again what `undo()` took back. */
  redo(options?: WarGanttLinkOptions): boolean {
    return this.#links?.applyStep(this.self, 'redo', options) ?? false;
  }

  /** Computes every date again, as `recalculate()` does. */
  rescheduleAll(): Promise<WarGanttScheduleDetail> {
    return this.recalculate();
  }

  /** Opens a summary task. */
  expand(id: string): void {
    this.#setCollapsed(id, false);
  }

  /** Closes a summary task. */
  collapse(id: string): void {
    this.#setCollapsed(id, true);
  }

  /** Opens or closes a summary task. */
  toggle(id: string): void {
    this.#setCollapsed(id, !this.collapsed.has(id));
  }

  /** Opens every summary task. */
  expandAll(): void {
    this.collapsed = new Set();
  }

  /** Closes every summary task. */
  collapseAll(): void {
    const { nodes } = getData(this.self).model;
    this.collapsed = new Set(
      nodes.filter((node) => node.children.length).map((node) => node.id),
    );
  }

  /** One zoom level closer; false when there is none. */
  zoomIn(): boolean {
    return this.#applyStep(1);
  }

  /** One zoom level wider; false when there is none. */
  zoomOut(): boolean {
    return this.#applyStep(-1);
  }

  /** Asks for the next level; the zoom code shows it, loading first if needed. */
  #applyStep(step: 1 | -1): boolean {
    const next = getNextLevel(this.self, step);
    if (!next) return false;
    this.pendingLevel = next;
    this.useFeature<typeof Zoom>('zoom', (zoom) =>
      zoom.applyPendingLevel(this.self),
    );
    return true;
  }

  canZoomIn(): boolean {
    return getNextLevel(this.self, 1) !== undefined;
  }

  canZoomOut(): boolean {
    return getNextLevel(this.self, -1) !== undefined;
  }

  /** Chooses the scale and zoom that show the whole project. */
  zoomToFit(): void {
    this.useFeature<typeof Zoom>(
      'zoom',
      (zoom) => void zoom.applyFit(this.self),
    );
  }

  /** Scrolls the timeline to a date (`YYYY-MM-DD`). */
  scrollToDate(date: string | Date): void {
    applyScrollDate(this.self, date, this.scrollBehaviour);
  }

  /** Measures the chart again; for when `layout.observeResize` is false. */
  refreshLayout(): void {
    measureViewport(this.self);
    this.requestUpdate();
  }

  /** Scrolls the timeline to today. */
  scrollToToday(): void {
    applyScrollDate(this.self, undefined, this.scrollBehaviour);
  }

  /** Opens the parents of a task and scrolls to it. */
  scrollToTask(id: string): void {
    const node = getData(this.self).model.byId.get(id);
    if (!node) return;
    for (let p = node.parent; p; p = p.parent) this.expand(p.id);
    this.activeId = id;
    void this.updateComplete.then(() => applyScrollRow(this.self, id, true));
  }

  #setCollapsed(id: string, isClosed: boolean): void {
    if (this.collapsed.has(id) === isClosed) return;
    const detail = { id, expanded: !isClosed };
    if (!this.emit('task-toggle', detail, { cancelable: true })) return;
    const next = new Set(this.collapsed);
    if (isClosed) next.add(id);
    else next.delete(id);
    this.collapsed = next;
  }

  /** Shows the Gantt or the table; `view.allowTableMode: false` forbids it. */
  setViewMode(mode: WarGanttViewMode): void {
    this.useFeature<typeof TableView>('tableView', (table) =>
      table.applyMode(this.self, mode),
    );
  }

  /** Computes the dates again with the built-in rules or your engine. */
  async recalculate(): Promise<WarGanttScheduleDetail> {
    const schedule = await this.loadPart<typeof Schedule>('schedule');
    return (
      (await schedule?.computeSchedule(this.self)) ?? { changes: [], tasks: [] }
    );
  }

  /** A task with `isCritical` and `totalSlack` from the critical path. */
  getTask(id: string): WarGanttCriticalTask | undefined {
    return getCriticalTask(this.self, id);
  }

  /** The first and last rows on screen. */
  getVisibleRowRange(): WarGanttVisibleRange {
    return computeVisibleRange(this.self);
  }
}
