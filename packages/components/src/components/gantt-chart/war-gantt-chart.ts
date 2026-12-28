import { en } from '@warlockcode/warui-core/i18n/messages/gantt-chart';
import { defineFeatures } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { ganttBarStyles } from './gantt-bar-styles.js';
import {
  applyDirection,
  applyScheduling,
  emitReady,
  emitVisibleRange,
  syncVisibleRange,
} from './gantt-lifecycle.js';
import { GanttMethods } from './gantt-methods.js';
import { syncPanes } from './gantt-scroll.js';
import {
  applyInitialCollapse,
  loadNeeded,
  syncScrollDay,
} from './gantt-updates.js';
import { GanttFormat } from './gantt-format.js';
import { renderChart } from './gantt-render.js';
import { getData } from './gantt-state.js';
import { ganttStyles } from './gantt-styles.js';
import type { WarGanttView } from './gantt-types.js';
import { getViewMode, getViewName } from './gantt-view-name.js';
import {
  applyScrollDate,
  computeScrollKey,
  measureViewport,
  NARROW_WIDTH,
} from './gantt-viewport.js';

registerMessages('ganttChart', 'en', en);

export type * from './gantt-types.js';

const watchWidth = createWidthWatcher();

/** Properties that can need a part of the chart that is not here yet. */
const LOADERS = [
  'dependencies',
  'autoSchedule',
  'scheduling',
  'criticalPath',
  'showBaseline',
  'view',
  'hideToolbar',
  'a11y',
  'legend',
  'layout',
  'onLayoutModeChange',
  'tableView',
  'onViewModeChange',
  'tasks',
  'theme',
  'animation',
  'onMotionPreferenceChange',
];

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
 * @csspart grid-pane - Task table.
 * @csspart timeline-pane - Dates, bars and links.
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
 * @csspart splitter - Handle between table and timeline.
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
 * @fires {CustomEvent<WarGanttTaskChangeDetail>} war-task-change - Cancelable; the user moved, resized or renamed a task or changed its progress.
 * @fires {CustomEvent<WarGanttOutlineDetail>} war-task-add - Cancelable; the user is adding a task.
 * @fires {CustomEvent<WarGanttOutlineDetail>} war-task-delete - Cancelable; the user is deleting a task and everything under it.
 * @fires {CustomEvent<WarGanttOutlineDetail>} war-task-move - Cancelable; the user is indenting or outdenting a task.
 * @fires {CustomEvent<WarGanttHistoryDetail>} war-history - Cancelable; undo or redo is about to be applied.
 * @fires {CustomEvent<{field: string, width: number}>} war-column-resize - The user resized a column.
 * @fires {CustomEvent<WarGanttDependencyDetail>} war-dependency-add - Cancelable; the user linked two tasks.
 * @fires {CustomEvent<WarGanttDependencyDetail>} war-dependency-remove - Cancelable; the user removed a link.
 * @fires {CustomEvent<{id: string, expanded: boolean}>} war-task-toggle - Cancelable; a summary is about to open or close.
 * @fires {CustomEvent<{id: string}>} war-task-select - A task was chosen.
 * @fires {CustomEvent<WarGanttDragDetail>} war-task-drag-start - Cancelable; a bar starts to be dragged.
 * @fires {CustomEvent<WarGanttDragDetail>} war-task-drag - The dragged dates changed.
 * @fires {CustomEvent<WarGanttDragDetail>} war-task-drag-end - The drag ended or was given up.
 * @fires {CustomEvent<WarGanttCriticalDetail>} war-critical-path-change - The analysis was switched, or its result changed.
 * @fires {CustomEvent<{direction: 'ltr' | 'rtl'}>} war-direction-change - The writing direction changed.
 * @fires {CustomEvent<WarGanttMotionDetail>} war-motion-preference-change - The system's motion setting changed.
 * @fires {CustomEvent<WarGanttLayoutModeDetail>} war-layout-mode-change - The narrow layout changed.
 * @fires {CustomEvent<WarGanttViewModeDetail>} war-view-mode-change - Gantt view or table view was chosen.
 * @fires {CustomEvent<WarGanttSplitterDetail>} war-splitter-resize-start - The splitter starts to move.
 * @fires {CustomEvent<WarGanttSplitterDetail>} war-splitter-resize - The table has a new width.
 * @fires {CustomEvent<WarGanttSplitterDetail>} war-splitter-resize-end - The resize ended or was given up.
 * @fires {CustomEvent<{mode: WarGanttPaneMode}>} war-pane-mode-change - Both panes, the table or the timeline are shown.
 * @fires {CustomEvent<WarGanttLayoutChangeDetail>} war-layout-change - The layout changed, with the reason.
 * @fires {CustomEvent<{state: WarGanttLayoutState}>} war-layout-state-change - The layout was changed.
 * @fires {CustomEvent<{previous: string, current: string}>} war-breakpoint-change - A responsive breakpoint was crossed.
 * @fires {CustomEvent<{pane: WarGanttPane}>} war-pane-collapse - Cancelable; a pane is closing.
 * @fires {CustomEvent<{pane: WarGanttPane}>} war-pane-expand - Cancelable; a pane is opening.
 * @fires {CustomEvent<{scale: string, zoom: number}>} war-scale-change - The user changed the scale or the zoom.
 */
export class WarGanttChart extends GanttMethods {
  static override styles = [WarElement.styles, ganttStyles, ganttBarStyles];

  static override features = defineFeatures({
    links: {
      props: { dependencies: [] },
      load: () => import('./features/links.js'),
    },
    schedule: {
      props: {
        autoSchedule: false,
        criticalPath: false,
        scheduling: undefined,
      },
      load: () => import('./features/schedule.js'),
    },
    baseline: {
      props: { showBaseline: false },
      load: () => import('./features/baseline.js'),
    },
    a11y: {
      props: {
        a11y: undefined,
        theme: undefined,
        animation: undefined,
        onMotionPreferenceChange: undefined,
      },
      load: () => import('./features/a11y.js'),
    },
    legend: {
      props: { legend: undefined },
      load: () => import('./features/legend.js'),
    },
    layout: {
      props: { layout: undefined, onLayoutModeChange: undefined },
      load: () => import('./features/layout.js'),
    },
    tableView: {
      props: { tableView: undefined, onViewModeChange: undefined },
      load: () => import('./features/table-view.js'),
    },
    speech: { props: {}, load: () => import('./features/speech.js') },
    edit: { props: {}, load: () => import('./features/edit.js') },
    keyboard: { props: {}, load: () => import('./features/keyboard.js') },
    selection: { props: {}, load: () => import('./features/selection.js') },
    toolbar: { props: {}, load: () => import('./features/toolbar.js') },
    pane: { props: {}, load: () => import('./features/pane.js') },
    zoom: { props: {}, load: () => import('./features/zoom.js') },
    text: { props: {}, load: () => import('./features/text.js') },
  });

  #seen = new Set<string>();
  #scrollKey = '';
  #frame = 0;
  #isPlaced = false;
  #rangeStart: number | undefined;

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(
      // A frame later: drawing inside the observer can resize it again.
      watchWidth(this, () =>
        requestAnimationFrame(() => {
          if (this.layout?.observeResize === false) return;
          if (measureViewport(this)) this.requestUpdate();
        }),
      ),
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
    return !this.layoutMode && this.viewport.width < NARROW_WIDTH;
  }

  /** @internal The view after fitting it to the width. */
  get shownView(): WarGanttView {
    if (getViewMode(this) === 'table') return 'table';
    const pane = this.paneChoice ?? this.layout?.paneMode;
    const name = pane ? (pane === 'grid' ? 'table' : pane) : getViewName(this);
    if (name === 'split' && this.layoutMode === 'timeline-only')
      return 'timeline';
    return name === 'split' && this.isNarrow ? this.narrowPane : name;
  }

  /** @internal Keeps the panes level; draws when new rows or days come into view. */
  readonly handleScroll = (event: Event): void => {
    syncPanes(this, event.target as HTMLElement);
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      measureViewport(this);
      emitVisibleRange(this);
      if (computeScrollKey(this) !== this.#scrollKey) this.requestUpdate();
    });
  };

  /** @internal */
  readonly handleRetry = (): void => {
    this.hasFailed = false;
    void loadNeeded(this);
  };

  override willUpdate(changed: Map<string, unknown>): void {
    if (changed.has('tasks')) applyInitialCollapse(this, this.#seen);
    this.#scrollKey = computeScrollKey(this);
  }

  protected override firstUpdated(): void {
    void emitReady(this);
  }

  override updated(changed: Map<string, unknown>): void {
    if (LOADERS.some((name) => changed.has(name))) void loadNeeded(this);
    applyDirection(this);
    if (measureViewport(this)) this.requestUpdate();
    this.#rangeStart = syncScrollDay(this, changed, this.#rangeStart);
    // The first picture with tasks starts at the beginning of the project.
    if (!this.#isPlaced && this.tasks?.length) {
      this.#isPlaced = true;
      applyScrollDate(this, new Date(getData(this).bounds[0] * 86_400_000));
    }
    applyScheduling(this);
    syncVisibleRange(this);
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
