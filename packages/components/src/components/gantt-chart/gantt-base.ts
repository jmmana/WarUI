import { nothing } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { GanttLink } from '@warlockcode/warui-core/gantt/graph';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import { loadFeature, renderFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { GanttFormat } from './gantt-format.js';
import { GanttProperties } from './gantt-properties.js';
import { getData, getRows } from './gantt-state.js';
import type { GanttView } from './gantt-view.js';
import {
  createViewport,
  computePanes,
  applyScrollRow,
} from './gantt-viewport.js';
import type * as Edit from './features/edit.js';
import type { EditController } from './gantt-edit-controller.js';
import type * as Schedule from './features/schedule.js';
import type * as Links from './features/links.js';
import type * as Baseline from './features/baseline.js';
import type * as TextView from './features/text.js';
import type { WarGanttChart } from './war-gantt-chart.js';

/** What the parts of the chart share: features, focus, selection and announcements. */
export class GanttBase extends GanttProperties {
  /** @internal */ viewport = createViewport();
  readonly #live = new LiveRegionController(this);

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
    if (!this.criticalPath) return undefined;
    return this.feature<typeof Schedule>('schedule')?.getCritical(this.#self);
  }

  /** @internal Links that end at a task. */
  predecessorsOf(node: GanttNode): readonly GanttLink[] {
    const links = this.feature<typeof Links>('links');
    return links?.getIncoming(this.#self, node) ?? [];
  }

  /** @internal */
  renderLinks(view: GanttView, start: number, end: number): unknown {
    if (!this.dependencies?.length) return nothing;
    return renderFeature(this, 'links', [view, start, end]);
  }

  /** @internal */
  renderBaseline(view: GanttView, node: GanttNode): unknown {
    return this.feature<typeof Baseline>('baseline')?.render(
      this.#self,
      view,
      node,
    );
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

  /** @internal Calls the editor, downloading it first when needed. */
  runEdit(action: (editor: EditController) => void): void {
    const editor = this.getEditor();
    if (editor) return action(editor);
    void this.loadPart('edit').then(() => {
      const loaded = this.getEditor();
      if (loaded) action(loaded);
    });
  }

  /** @internal */
  getEditor(): EditController | undefined {
    return this.feature<typeof Edit>('edit')?.getController(this.#self);
  }

  /** @internal The text that follows a bar while it is dragged. */
  draftText(view: GanttView): string {
    return this.getEditor()?.formatDraft(view.fmt) ?? '';
  }

  /** @internal Says something to screen readers. */
  announce(message: string): void {
    this.#live.announce(message);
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

  /** @internal Moves the tab stop to a cell, bringing it into view. */
  focusCell(id: string, column: number): void {
    this.activeId = id;
    this.activeCol = column;
    const panes = computePanes(this.#self);
    const laneColumn = panes.showTable ? panes.columns.length : 0;
    const isLane = panes.showLane && column === laneColumn;
    applyScrollRow(this.#self, id, isLane);
    void this.updateComplete.then(() => {
      const row = [...this.renderRoot.querySelectorAll('.row')].find(
        (item) => (item as HTMLElement).dataset['id'] === id,
      );
      row
        ?.querySelector<HTMLElement>(`[data-col="${column}"]`)
        ?.focus({ preventScroll: true });
    });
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
}
