import { en } from '@warlockcode/warui-core/i18n/messages/gantt-chart';
import { defineFeatures } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { ganttBarStyles } from './gantt-bar-styles.js';
import { GanttBase } from './gantt-base.js';
import { GanttFormat } from './gantt-format.js';
import { renderChart } from './gantt-render.js';
import { getData } from './gantt-state.js';
import { ganttStyles } from './gantt-styles.js';
import type { WarGanttScale, WarGanttView } from './gantt-types.js';
import {
  applyFit,
  applyScrollDate,
  applyScrollRow,
  applyZoom,
  computeScrollKey,
  measureViewport,
  NARROW_WIDTH,
} from './gantt-viewport.js';

registerMessages('ganttChart', 'en', en);

export type * from './gantt-types.js';

const watchWidth = createWidthWatcher();

/**
 * Project planning chart: a task table with an outline on one side and a
 * timeline on the other, with dependencies, editing, automatic scheduling and
 * critical path. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-gantt-chart
 *
 * @slot toolbar - Extra buttons at the end of the toolbar.
 * @csspart toolbar - Toolbar.
 * @csspart button - Toolbar button.
 * @csspart scale - Time scale list.
 * @csspart frame - Area below the toolbar.
 * @csspart scroller - Scrolling tree grid.
 * @csspart header - Column and time headers.
 * @csspart row - One task row.
 * @csspart cell - Table cell.
 * @csspart toggle - Expand and collapse mark.
 * @csspart bar - Task bar (also `task`, `summary`, `milestone`, `critical`).
 * @csspart progress - Done part of a bar.
 * @csspart bar-label - Name and assignees after a bar.
 * @csspart baseline - Baseline under a bar.
 * @csspart link - Dependency line (also `critical`, `selected`).
 * @csspart today - Today line.
 * @csspart divider - Handle between table and timeline.
 * @csspart text - The text view.
 * @csspart error - Message when part of the chart cannot be loaded.
 * @csspart retry - Retry button.
 * @cssprop --war-gantt-height - Height of the chart (420px).
 * @cssprop --war-gantt-font-size - Text size.
 * @cssprop --war-gantt-bar-color - Bars without a colour or category.
 * @cssprop --war-gantt-summary-color - Summary bars.
 * @cssprop --war-gantt-critical-color - Critical bars and links.
 * @cssprop --war-gantt-today-color - Today line.
 * @cssprop --war-gantt-off-background - Days without work.
 * @fires {CustomEvent<WarGanttTaskChangeDetail>} war-task-change - Cancelable; the user moved or resized a task or changed its progress.
 * @fires {CustomEvent<WarGanttDependencyDetail>} war-dependency-add - Cancelable; the user linked two tasks.
 * @fires {CustomEvent<WarGanttDependencyDetail>} war-dependency-remove - Cancelable; the user removed a link.
 * @fires {CustomEvent<{id: string, expanded: boolean}>} war-task-toggle - Cancelable; a summary is about to open or close.
 * @fires {CustomEvent<{id: string}>} war-task-select - A task was chosen.
 * @fires {CustomEvent<{scale: string, zoom: number}>} war-scale-change - The user changed the scale or the zoom.
 */
export class WarGanttChart extends GanttBase {
  static override styles = [WarElement.styles, ganttStyles, ganttBarStyles];

  static override features = defineFeatures({
    links: {
      props: { dependencies: [] },
      load: () => import('./features/links.js'),
    },
    schedule: {
      props: { autoSchedule: false, criticalPath: false },
      load: () => import('./features/schedule.js'),
    },
    baseline: {
      props: { showBaseline: false },
      load: () => import('./features/baseline.js'),
    },
    edit: { props: {}, load: () => import('./features/edit.js') },
    text: { props: {}, load: () => import('./features/text.js') },
  });

  #seen = new Set<string>();
  #scrollKey = '';
  #frame = 0;
  #isPlaced = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(
      watchWidth(this, () => {
        if (measureViewport(this)) this.requestUpdate();
      }),
    );
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this.#frame) cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#isPlaced = false;
  }

  /** @internal */
  get isNarrow(): boolean {
    return this.viewport.width < NARROW_WIDTH;
  }

  /** @internal The view after fitting it to the width. */
  get shownView(): WarGanttView {
    return this.view === 'split' && this.isNarrow ? this.narrowPane : this.view;
  }

  /** Dependencies that are not drawn: unknown tasks, repeats and circles. */
  get rejectedDependencies() {
    return this.dependencies.filter((dependency) =>
      this.feature<typeof import('./features/links.js')>('links')?.isRejected(
        this,
        dependency,
      ),
    );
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
    const { nodes } = getData(this).model;
    this.collapsed = new Set(
      nodes.filter((node) => node.children.length).map((node) => node.id),
    );
  }

  zoomIn(): void {
    void applyZoom(this, { zoom: this.zoom * 1.25 });
  }

  zoomOut(): void {
    void applyZoom(this, { zoom: this.zoom / 1.25 });
  }

  /** Chooses the scale and zoom that show the whole project. */
  zoomToFit(): void {
    void applyFit(this);
  }

  /** Scrolls the timeline to a date (`YYYY-MM-DD`). */
  scrollToDate(date: string | Date): void {
    applyScrollDate(this, date);
  }

  /** Scrolls the timeline to today. */
  scrollToToday(): void {
    applyScrollDate(this);
  }

  /** Opens the parents of a task and scrolls to it. */
  scrollToTask(id: string): void {
    const node = getData(this).model.byId.get(id);
    if (!node) return;
    for (let p = node.parent; p; p = p.parent) this.expand(p.id);
    this.activeId = id;
    void this.updateComplete.then(() => applyScrollRow(this, id, true));
  }

  /** @internal */
  chooseScale(scale: string): void {
    void applyZoom(this, { scale: scale as WarGanttScale });
  }

  /** @internal */
  emitScale(): void {
    this.emit('scale-change', { scale: this.scale, zoom: this.zoom });
  }

  /** @internal */
  chooseView(pane: 'table' | 'timeline'): void {
    this.narrowPane = pane;
    if (this.view !== 'split') this.view = pane;
  }

  /** @internal */
  toggleTextView(): void {
    this.view = this.view === 'text' ? 'split' : 'text';
  }

  /** @internal */
  selectTask(id: string): void {
    this.selectedId = id;
    this.emit('task-select', { id });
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

  /** @internal One draw per frame, and only when new rows or days come into view. */
  readonly handleScroll = (): void => {
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      measureViewport(this);
      if (computeScrollKey(this) !== this.#scrollKey) this.requestUpdate();
    });
  };

  /** @internal */
  readonly handleClick = (event: Event): void => {
    const target = event.composedPath()[0] as HTMLElement;
    const toggle = target.dataset?.['toggle'];
    if (toggle) return this.toggle(toggle);
    const row = target.closest?.<HTMLElement>('.row');
    if (row) this.selectTask(row.dataset['id']!);
  };

  /** @internal */
  readonly handlePointer = (event: PointerEvent): void => {
    const target = event.composedPath()[0] as HTMLElement;
    if (this.readonly || event.button !== 0) return;
    if (!target.closest?.('[data-drag], [data-link]')) return;
    this.runEdit((editor) => editor.handlePointer(event, target));
  };

  /** @internal Keeps the tab stop where the focus is, and fetches the editor early. */
  readonly handleFocus = (event: Event): void => {
    const cell = (
      event.composedPath()[0] as HTMLElement
    ).closest?.<HTMLElement>('[data-col]');
    const row = cell?.closest<HTMLElement>('.row');
    if (!row) return;
    this.activeId = row.dataset['id']!;
    this.activeCol = Number(cell!.dataset['col']);
    if (!this.readonly) void this.loadPart('edit');
  };

  /** @internal */
  readonly handleRetry = (): void => {
    this.hasFailed = false;
    this.#loadNeeded();
  };

  /** Asks for the code the current properties need, to notice a failed download. */
  #loadNeeded(): void {
    if (this.dependencies?.length) void this.loadPart('links');
    if (this.autoSchedule || this.criticalPath) void this.loadPart('schedule');
    if (this.showBaseline) void this.loadPart('baseline');
    if (this.view === 'text') void this.loadPart('text');
  }

  /** Summaries given with `expanded: false` start closed, once. */
  #collapseNew(): void {
    const fresh = getData(this).model.nodes.filter(
      (node) => !this.#seen.has(node.id),
    );
    if (!fresh.length) return;
    for (const node of fresh) this.#seen.add(node.id);
    const closed = fresh.filter((node) => node.task.expanded === false);
    if (closed.length)
      this.collapsed = new Set([
        ...this.collapsed,
        ...closed.map((node) => node.id),
      ]);
  }

  override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has('tasks')) this.#collapseNew();
    this.#scrollKey = computeScrollKey(this);
  }

  override updated(changed: Map<string, unknown>): void {
    const wanted = [
      'dependencies',
      'autoSchedule',
      'criticalPath',
      'showBaseline',
      'view',
    ];
    if (wanted.some((name) => changed.has(name))) this.#loadNeeded();
    if (measureViewport(this)) this.requestUpdate();
    // The first picture with tasks starts at the beginning of the project.
    if (!this.#isPlaced && this.tasks?.length) {
      this.#isPlaced = true;
      applyScrollDate(this, new Date(getData(this).bounds[0] * 86_400_000));
    }
    super.updated(changed);
  }

  override render() {
    return renderChart(this, new GanttFormat(this.languageTag));
  }
}

defineWarElement('gantt-chart', WarGanttChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-gantt-chart': WarGanttChart;
  }
}
