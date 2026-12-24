import type { PropertyDeclarations } from 'lit';
import type { GanttNode } from '@warlockcode/warui-core/gantt/tree';
import type { GanttSpan } from '@warlockcode/warui-core/gantt/types';
import type {
  WarGanttColumn,
  WarGanttCriticalPathOptions,
  WarGanttScale,
  WarGanttDependency,
  WarGanttTask,
  WarGanttView,
  WarGanttViewMode,
  WarGanttViewOptions,
} from './gantt-types.js';
import { WarElement } from '../../base/war-element.js';

/** The dates of a task while it is being dragged. */
export interface GanttDraft extends GanttSpan {
  id: string;
  progress: number;
}

const parseList = (value: string | null): string[] =>
  (value ?? '').split(/[\s,]+/).filter(Boolean);

const listConverter = { fromAttribute: parseList };
const numbersConverter = {
  fromAttribute: (value: string | null) => parseList(value).map(Number),
};

/** The attribute takes a name; an object stays a property. */
const viewConverter = {
  fromAttribute: (value: string | null) => value ?? 'split',
  toAttribute: (value: unknown) => (typeof value === 'string' ? value : null),
};

/** The reactive properties of the Gantt chart and their defaults. */
export class GanttProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    tasks: { attribute: false },
    dependencies: { attribute: false },
    columns: { attribute: false },
    scale: { type: String, reflect: true },
    zoom: { type: Number },
    view: { reflect: true, converter: viewConverter },
    readonly: { type: Boolean, reflect: true },
    autoSchedule: { type: Boolean, attribute: 'auto-schedule' },
    criticalPath: {
      attribute: 'critical-path',
      converter: { fromAttribute: (value: string | null) => value !== null },
    },
    showBaseline: { type: Boolean, attribute: 'show-baseline' },
    nonWorkingDays: {
      attribute: 'non-working-days',
      converter: numbersConverter,
    },
    holidays: { converter: listConverter },
    firstDayOfWeek: { type: Number, attribute: 'first-day-of-week' },
    tableWidth: { type: Number, attribute: 'table-width' },
    rowHeight: { type: Number, attribute: 'row-height', noAccessor: true },
    label: { type: String },
    today: { type: String },
    hideToolbar: { type: Boolean, attribute: 'hide-toolbar' },
    collapsed: { state: true },
    selectedId: { state: true },
    activeId: { state: true },
    activeCol: { state: true },
    draft: { state: true },
    linkFrom: { state: true },
    renaming: { state: true },
    columnWidths: { state: true },
    narrowPane: { state: true },
    hasFailed: { state: true },
  };

  /** Flat (`parentId`) or nested (`children`) tasks. */
  declare tasks: readonly WarGanttTask[];
  declare dependencies: readonly WarGanttDependency[];
  /** Columns of the task table; empty shows name, start, end, duration and progress. */
  declare columns: readonly WarGanttColumn[];
  /** Unit of the lower header row: `day`, `week`, `month` or `quarter`. */
  declare scale: WarGanttScale;
  /** Width factor of the days of `scale`; `zoomLevel` sets both. */
  declare zoom: number;
  /** `split`, `table`, `timeline` or `text` (a plain table of every task). */
  declare view: WarGanttView | WarGanttViewOptions;
  declare readonly: boolean;
  /** Short for `scheduling.enabled`: keeps every link true. */
  declare autoSchedule: boolean;
  /** `true`, or options: `enabled`, `cssClass`, `highlight`. */
  declare criticalPath: boolean | WarGanttCriticalPathOptions;
  declare showBaseline: boolean;
  /** Week days without work, 0 = Sunday; none by default. */
  declare nonWorkingDays: readonly number[];
  /** Dates (`YYYY-MM-DD`) without work. */
  declare holidays: readonly string[];
  /** First day of the week, 0 = Sunday. */
  declare firstDayOfWeek: number;
  /** Width of the task table in pixels; 0 chooses it. */
  declare tableWidth: number;
  /** Accessible name of the chart. */
  declare label: string;
  /** Date of the today line (`YYYY-MM-DD`); the current date when empty. */
  declare today: string;
  declare hideToolbar: boolean;
  /** @internal */ declare collapsed: ReadonlySet<string>;
  /** @internal */ declare selectedId: string;
  /** @internal */ declare activeId: string;
  /** @internal */ declare activeCol: number;
  /** @internal */ declare draft: GanttDraft | undefined;
  /** @internal */ declare linkFrom: GanttNode | undefined;
  /** @internal Id of the task whose name is being typed. */
  declare renaming: string;
  /** @internal Widths the user gave to columns, by field. */
  declare columnWidths: Readonly<Record<string, number>>;
  /** @internal */ declare narrowPane: 'table' | 'timeline';
  /** @internal */ declare hasFailed: boolean;

  #rowHeight = 36;
  /** @internal Height the text needs, when it is larger than `rowHeight`. */
  textRowHeight = 0;

  /** @internal The layout `view` names. */
  get viewName(): WarGanttView {
    const { view } = this;
    return typeof view === 'string' ? view : (view?.name ?? 'split');
  }

  set viewName(name: WarGanttView) {
    const { view } = this;
    this.view = typeof view === 'string' ? name : { ...view, name };
  }

  /** @internal `table` when `view` asks for it and allows it. */
  get viewMode(): WarGanttViewMode {
    const { view } = this;
    const isTable =
      typeof view === 'object' &&
      view.mode === 'table' &&
      view.allowTableMode !== false;
    return isTable ? 'table' : 'gantt';
  }

  /** Pixels of one row; grows with the text when `layout` is given. */
  get rowHeight(): number {
    return Math.max(this.#rowHeight, this.textRowHeight);
  }

  set rowHeight(value: number) {
    const old = this.rowHeight;
    this.#rowHeight = value;
    this.requestUpdate('rowHeight', old);
  }

  constructor() {
    super();
    this.tasks = [];
    this.dependencies = [];
    this.columns = [];
    this.scale = 'day';
    this.zoom = 1;
    this.view = 'split';
    this.readonly = false;
    this.autoSchedule = false;
    this.criticalPath = false;
    this.showBaseline = false;
    this.nonWorkingDays = [];
    this.holidays = [];
    this.firstDayOfWeek = 1;
    this.tableWidth = 0;
    this.label = '';
    this.today = '';
    this.hideToolbar = false;
    this.collapsed = new Set();
    this.selectedId = '';
    this.activeId = '';
    this.activeCol = 0;
    this.draft = undefined;
    this.linkFrom = undefined;
    this.renaming = '';
    this.columnWidths = {};
    this.narrowPane = 'table';
    this.hasFailed = false;
  }
}
