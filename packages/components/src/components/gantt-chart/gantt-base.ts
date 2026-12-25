import { nothing } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { GanttLink } from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { loadFeature, renderFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { getCriticalOptions } from './gantt-critical.js';
import type { GanttFormat } from './gantt-format.js';
import type { WarGanttZoomLevel } from './gantt-option-types.js';
import { GanttOptionProperties } from './gantt-option-properties.js';
import { getData, getRows } from './gantt-state.js';
import type { GanttView } from './gantt-view.js';
import { getViewMode } from './gantt-view-name.js';
import { createViewport } from './gantt-viewport.js';
import type * as Edit from './features/edit.js';
import type { EditController } from './gantt-edit-controller.js';
import type * as Schedule from './features/schedule.js';
import type * as Legend from './features/legend.js';
import type * as Layout from './features/layout.js';
import type * as TableView from './features/table-view.js';
import type { WarGanttLayoutMode } from './gantt-a11y-types.js';
import type * as Pane from './features/pane.js';
import type * as Links from './features/links.js';
import type * as Baseline from './features/baseline.js';
import type * as TextView from './features/text.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** What the parts of the chart share: features, focus, selection and events. */
export class GanttBase extends GanttOptionProperties {
  /** @internal The date held in the middle while the scale changes. */
  zoomAnchor:
    { day: number; from: number; to: number; isPending: boolean } | undefined;
  /** @internal A zoom level asked for during a drag. */
  pendingLevel: WarGanttZoomLevel | undefined;
  /** @internal */ viewport = createViewport();
  /** @internal How the dates travel to a date asked for. */
  scrollBehaviour: 'auto' | 'smooth' = 'auto';

  get #self(): WarGanttChart {
    return this as unknown as WarGanttChart;
  }

  /** @internal The language of dates and texts. */
  get languageTag(): string {
    return resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
  }

  /** @internal Critical tasks and slack, once the scheduling code is here. */
  get critical() {
    if (!getCriticalOptions(this.#self).enabled) return undefined;
    return this.feature<typeof Schedule>('schedule')?.getCritical(this.#self);
  }

  /** @internal Links that end at a task. */
  predecessorsOf(node: GanttNode): readonly GanttLink[] {
    const links = this.feature<typeof Links>('links');
    return links?.getIncoming(this.#self, node) ?? [];
  }

  /** @internal The planned dates in words, once the baseline code is here. */
  describeBaseline(node: GanttNode, fmt: GanttFormat): string {
    const baseline = this.feature<typeof Baseline>('baseline');
    return baseline?.formatNote(node, fmt) ?? '';
  }

  /** @internal What the links say of a row, once their code is here. */
  describeLinks(node: GanttNode, fmt: GanttFormat, isCell = false): string {
    const links = this.feature<typeof Links>('links');
    return links?.formatIncoming(this.#self, node, fmt, isCell) ?? '';
  }

  /** @internal */
  renderLinks(view: GanttView, start: number, end: number): unknown {
    if (!this.dependencies?.length) return nothing;
    return renderFeature(this, 'links', [view, start, end]);
  }

  /** @internal True when the bar of a task makes room for a baseline below. */
  hasUnderBaseline(node: GanttNode): boolean {
    return (
      this.showBaseline &&
      !!node.baseline &&
      this.baselinePosition === 'below' &&
      this.hasPart('baseline')
    );
  }

  /** @internal */
  renderBaseline(view: GanttView, node: GanttNode): unknown {
    return this.feature<typeof Baseline>('baseline')?.render(
      this.#self,
      view,
      node,
    );
  }

  /** @internal The table width, once the splitter code is here. */
  askTableWidth(sum: number): number | undefined {
    return this.feature<typeof Pane>('pane')?.getTableWidth(this.#self, sum);
  }

  /** @internal Every property, while the table stands in for the Gantt. */
  get tableColumns() {
    if (getViewMode(this.#self) !== 'table') return undefined;
    return this.feature<typeof TableView>('tableView')?.getTableColumns(
      this.#self,
    );
  }

  /** @internal Set once `layout` is in use. */
  get layoutMode(): WarGanttLayoutMode | undefined {
    return this.feature<typeof Layout>('layout')?.getMode(this.#self);
  }

  /** @internal Marks, classes and words that do not rely on colour. */
  get cues(): typeof Legend | undefined {
    return this.feature<typeof Legend>('legend');
  }

  /** @internal */
  renderText(fmt: GanttFormat): unknown {
    return (
      this.feature<typeof TextView>('text')?.render(this.#self, fmt) ?? nothing
    );
  }

  /** @internal Loads a feature and shows the retry message when it cannot. */
  async loadPart<T>(name: string): Promise<T | undefined> {
    const module = await loadFeature<T>(this, name);
    if (module) this.requestUpdate();
    else this.hasFailed = true;
    return module;
  }

  /** @internal Calls a feature, downloading it first when needed. */
  useFeature<T>(name: string, run: (module: T) => void): void {
    const module = this.feature<T>(name);
    if (module) return run(module);
    void this.loadPart<T>(name).then((loaded) => {
      if (loaded) run(loaded);
    });
  }

  /** @internal True once the code of a feature is here. */
  hasPart(name: string): boolean {
    return this.feature(name) !== undefined;
  }

  /** @internal The part of the template a feature draws. */
  renderPart(name: string, ...args: unknown[]): unknown {
    return renderFeature(this, name, args);
  }

  /** @internal */
  getEditor(): EditController | undefined {
    return this.feature<typeof Edit>('edit')?.getController(this.#self);
  }

  /** @internal The text that follows a bar while it is dragged. */
  draftText(view: GanttView): string {
    return this.getEditor()?.formatDraft(view.fmt) ?? '';
  }

  /** @internal Fires a `war-*` event; false when a listener cancels it. */
  emitEvent(name: string, detail: unknown, isCancelable = false): boolean {
    return this.emit(name, detail, { cancelable: isCancelable });
  }

  /** @internal The row that holds the tab stop. */
  activeRow(): GanttNode | undefined {
    const { rows, index } = getRows(this.#self);
    let node = getData(this.#self).model.byId.get(this.activeId);
    while (node && !index.has(node)) node = node.parent;
    return node ?? rows[0];
  }

  /** @internal The column that holds the tab stop. */
  activeColumn(view: GanttView): number {
    const count =
      (view.showTable ? view.columns.length : 0) + (view.showLane ? 1 : 0);
    return Math.max(0, Math.min(this.activeCol, count - 1));
  }
}
