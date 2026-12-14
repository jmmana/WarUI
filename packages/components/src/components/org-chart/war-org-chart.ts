import { warOrgChartText } from './org-chart-integration.js';
import {
  css,
  html,
  svg,
  type PropertyDeclarations,
  type PropertyValues,
  type SVGTemplateResult,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import {
  field,
  toNumber,
  WarChartElement,
  type ChartBox,
} from '../chart-kit/chart-element.js';
import type {
  WarChartMark,
  WarChartTableData,
} from '../chart-kit/chart-types.js';
import {
  connectorPath,
  layoutOrgChart,
  printPages,
  warOrgChartLabelBox,
  type OrgLayout,
  type WarOrgChartPage,
  type WarOrgChartChildLayout,
  type WarOrgChartOrientation,
  type WarOrgChartParentAlign,
  type WarOrgChartPlaced,
} from './org-layout.js';
import {
  buildOrgTree,
  chainOf,
  pathBetween,
  type OrgTree,
  type WarOrgChartIssue,
  type WarOrgChartNode,
} from './org-tree.js';

export type WarOrgChartConnectorStyle = 'elbow' | 'straight' | 'curve';
export type WarOrgChartShape = 'card' | 'pill' | 'box';
export type WarOrgChartFilterMode = 'dim' | 'hide';

/** A contact shortcut: `field` of the record becomes a `scheme:` link, or whatever `href` returns. */
export interface WarOrgChartAction {
  id: string;
  label: string;
  field: string;
  scheme?: 'mailto' | 'tel' | 'sms' | 'https';
  href?: (value: string) => string;
}

export interface WarOrgChartLink {
  from: string;
  to: string;
  label?: string;
}

export interface WarOrgChartRule {
  when: (record: unknown) => boolean;
  color: string;
  label?: string;
}

export interface WarOrgChartRelations {
  manager: string | undefined;
  peers: string[];
  reports: string[];
  chain: string[];
}

export interface WarOrgChartStats {
  nodes: number;
  roots: number;
  leaves: number;
  levels: number;
  vacant: number;
  averageSpan: number;
  largestSpan: number;
}

export type WarOrgChartSummaryItem = 'people' | 'vacant' | 'levels' | 'span';

export interface WarOrgChartKeymap {
  parent: string;
  child: string;
  previous: string;
  next: string;
  toggle: string;
  first: string;
}

export interface WarOrgChartTourStep {
  key: string;
  text?: string;
}

export interface WarOrgChartUsage {
  selections: number;
  toggles: number;
  searches: number;
  edits: number;
}

export interface WarOrgChartDiff {
  added: string[];
  removed: string[];
  moved: string[];
}

const str = (value: unknown): string =>
  typeof value === 'string' ||
  typeof value === 'number' ||
  typeof value === 'boolean'
    ? String(value)
    : '';

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => [...part][0]!.toUpperCase())
    .join('');

const clip = (text: string, width: number, size = 6.4): string => {
  const room = Math.max(3, Math.floor(width / size));
  return text.length > room ? `${text.slice(0, room - 1)}…` : text;
};

/**
 * Organisation chart: people or units laid out as a tree, from flat records
 * with parent ids or from nested records.
 *
 * @element war-org-chart
 * @fires {CustomEvent} war-item-click - A node was activated (cancelable).
 * @fires {CustomEvent} war-item-hover - The pointer entered a node.
 * @fires {CustomEvent} war-item-menu - Context menu of a node was requested (cancelable).
 * @fires {CustomEvent} war-selection-change - The selection changed.
 * @fires {CustomEvent} war-legend-toggle - A category is about to be shown or hidden (cancelable).
 * @fires {CustomEvent} war-toggle - A branch was expanded or collapsed.
 * @fires {CustomEvent} war-change - The structure was edited.
 * @fires {CustomEvent} war-data-warning - The data has problems.
 * @fires {CustomEvent} war-data-error - Records could not be used.
 * @fires {CustomEvent} war-load - A branch or `source` delivered records.
 * @fires {CustomEvent} war-frame-change - The shown snapshot changed.
 * @fires {CustomEvent} war-tour-step - The guided tour moved to another node.
 * @fires {CustomEvent} war-theme-change - The theme changed.
 * @slot header - Content above the chart.
 * @slot footer - Content below the chart.
 * @csspart mark - One node.
 * @csspart node-name - The name of a node.
 * @csspart node-title - The second line of a node.
 * @csspart connector - A line between a manager and a report.
 * @csspart toggle - The expand and collapse button of a node.
 * @csspart band - A level band.
 * @csspart minimap - The overview map.
 * @csspart legend - The legend.
 * @csspart tooltip - The tooltip.
 * @csspart table - The data table.
 * @csspart group - A region around the nodes of one group.
 * @csspart summary - The strip of totals.
 * @csspart detail - The details of the selected node.
 * @csspart tour - The note of the current tour step.
 * @cssprop --war-chart-color-1 - First category colour (up to 12).
 */
export class WarOrgChart extends WarChartElement {
  static override styles = [
    WarChartElement.styles,
    css`
      .inline-edit {
        box-sizing: border-box;
        inline-size: 100%;
        block-size: 100%;
        font: inherit;
        padding: 0 0.25rem;
        color: var(--war-color-on-surface);
        background: var(--war-color-surface);
        border: 1px solid var(--war-color-primary);
        border-radius: 4px;
      }
      .node-action rect {
        fill: var(--war-color-surface);
        stroke: var(--war-color-primary);
        stroke-width: 1;
        cursor: pointer;
      }
      .node-action text {
        font-size: 9px;
        fill: var(--war-color-on-surface);
        pointer-events: none;
      }
      .node-action:focus-visible rect {
        stroke-width: 2.5;
      }
      .org-split {
        display: flex;
        gap: 1rem;
        align-items: flex-start;
      }
      .org-split > :first-child {
        flex: 1 1 auto;
        min-inline-size: 0;
      }
      .org-table {
        border-collapse: collapse;
        font-size: 0.8rem;
        color: var(--war-color-on-surface);
      }
      .org-table th,
      .org-table td {
        border: 1px solid var(--war-color-border);
        padding: 0.15rem 0.35rem;
        text-align: start;
      }
      .org-table tr[aria-selected='true'] {
        outline: 2px solid var(--war-color-primary);
      }
      .org-table input {
        font: inherit;
        inline-size: 100%;
        box-sizing: border-box;
        color: inherit;
        background: transparent;
        border: 0;
      }
      .vertical-label {
        writing-mode: vertical-rl;
      }
    `,
  ];

  static override properties: PropertyDeclarations = {
    idField: { type: String, attribute: 'id-field' },
    parentField: { type: String, attribute: 'parent-field' },
    titleField: { type: String, attribute: 'title-field' },
    photoField: { type: String, attribute: 'photo-field' },
    badgeField: { type: String, attribute: 'badge-field' },
    vacantField: { type: String, attribute: 'vacant-field' },
    tagsField: { type: String, attribute: 'tags-field' },
    hasChildrenField: { type: String, attribute: 'has-children-field' },
    rollupField: { type: String, attribute: 'rollup-field' },
    colorBy: { type: String, attribute: 'color-by' },
    keyFn: { attribute: false },
    virtualRoot: { type: String, attribute: 'virtual-root' },
    links: { attribute: false },
    fields: { attribute: false },
    nodeTemplate: { attribute: false },
    loadChildren: { attribute: false },
    highlightRules: { attribute: false },
    layoutOverride: { attribute: false },
    levelNames: { attribute: false },
    orientation: { type: String, reflect: true },
    siblingGap: { type: Number, attribute: 'sibling-gap' },
    levelGap: { type: Number, attribute: 'level-gap' },
    nodeWidth: { type: Number, attribute: 'node-width' },
    nodeHeight: { type: Number, attribute: 'node-height' },
    sizeMode: { type: String, attribute: 'size-mode' },
    childLayout: { type: String, attribute: 'child-layout' },
    parentAlign: { type: String, attribute: 'parent-align' },
    connectorStyle: { type: String, attribute: 'connector-style' },
    shape: { type: String },
    levelBands: { type: Boolean, attribute: 'level-bands' },
    animated: { type: Boolean },
    autoFit: { type: Boolean, attribute: 'auto-fit' },
    lod: { type: Boolean },
    lodThresholds: { attribute: false },
    expandButton: { type: Boolean, attribute: 'expand-button' },
    showCount: { type: Boolean, attribute: 'show-count' },
    avatarStack: { type: Boolean, attribute: 'avatar-stack' },
    collapsed: { attribute: false },
    depth: { type: Number },
    rootId: { type: String, attribute: 'root-id' },
    zoom: { type: Number },
    pan: { attribute: false },
    controls: { type: Boolean },
    minimap: { type: Boolean },
    breadcrumbs: { type: Boolean },
    draggable: { type: Boolean },
    spanLimits: { attribute: false },
    tagFilter: { type: String, attribute: 'tag-filter' },
    filters: { attribute: false },
    filterMode: { type: String, attribute: 'filter-mode' },
    searchFields: { attribute: false },
    treeKeys: { type: Boolean, attribute: 'tree-keys' },
    keymap: { attribute: false },
    assistantField: { type: String, attribute: 'assistant-field' },
    groupField: { type: String, attribute: 'group-field' },
    summary: { type: Boolean },
    summaryItems: { attribute: false },
    successors: { attribute: false },
    detailPanel: { type: Boolean, attribute: 'detail-panel' },
    actions: { attribute: false },
    layoutMode: { attribute: 'layout-mode' },
    detailTemplate: { attribute: false },
    inlineEdit: { type: Boolean, attribute: 'inline-edit' },
    nodeActions: { type: Boolean, attribute: 'node-actions' },
    tableView: { type: Boolean, attribute: 'table-view' },
    tableColumns: { attribute: false },
    tableSort: { attribute: false },
    tableFilter: { type: String, attribute: 'table-filter' },
    writingMode: { attribute: 'writing-mode' },
    lineHeight: { type: Number, attribute: 'line-height' },
    editing: { state: true },
    tourIndex: { state: true },
    loaded: { state: true },
    editVersion: { state: true },
  };

  declare idField: string;
  declare parentField: string;
  declare titleField: string;
  declare photoField: string;
  declare badgeField: string;
  /** Records whose value here is true are open positions. */
  declare vacantField: string;
  declare tagsField: string;
  /** Records with a true value here have branches to load. */
  declare hasChildrenField: string;
  /** Number field summed over each branch, shown instead of the head count. */
  declare rollupField: string;
  /** Field whose value picks the colour and the legend entry. */
  declare colorBy: string;
  declare keyFn: ((record: unknown, index: number) => string) | undefined;
  /** Adds one shared parent over all top level records. */
  declare virtualRoot: string;
  /** Secondary relations drawn as dashed lines. */
  declare links: WarOrgChartLink[] | undefined;
  /** Extra fields shown on each node, one per line. */
  declare fields: string[] | undefined;
  declare nodeTemplate: ((record: unknown) => string[]) | undefined;
  declare loadChildren: ((record: unknown) => Promise<unknown[]>) | undefined;
  declare highlightRules: WarOrgChartRule[] | undefined;
  declare layoutOverride: Record<string, WarOrgChartChildLayout> | undefined;
  declare levelNames: string[] | undefined;
  declare orientation: WarOrgChartOrientation;
  declare siblingGap: number;
  declare levelGap: number;
  declare nodeWidth: number;
  declare nodeHeight: number;
  declare sizeMode: 'fixed' | 'content';
  declare childLayout: WarOrgChartChildLayout;
  declare parentAlign: WarOrgChartParentAlign;
  declare connectorStyle: WarOrgChartConnectorStyle;
  declare shape: WarOrgChartShape;
  declare levelBands: boolean;
  declare animated: boolean;
  declare autoFit: boolean;
  /** Drops detail from the nodes as the chart is zoomed out. */
  declare lod: boolean;
  declare lodThresholds: [number, number];
  declare expandButton: boolean;
  declare showCount: boolean;
  declare avatarStack: boolean;
  declare collapsed: string[];
  /** Shows this many levels; 0 shows all. */
  declare depth: number;
  declare rootId: string;
  declare zoom: number;
  declare pan: [number, number];
  declare controls: boolean;
  declare minimap: boolean;
  declare breadcrumbs: boolean;
  declare draggable: boolean;
  /** Fewest and most direct reports before a manager is flagged. */
  declare spanLimits: [number, number] | undefined;
  declare tagFilter: string;
  declare filters: Record<string, unknown> | undefined;
  declare filterMode: WarOrgChartFilterMode;
  declare searchFields: string[];
  /** Moves with the arrows along the tree: up to the manager, down to a report, sideways between peers. */
  declare treeKeys: boolean;
  /** Replaces the keys of tree navigation; values are `KeyboardEvent.key` names. */
  declare keymap: Partial<WarOrgChartKeymap> | undefined;
  /** Records with a true value here are assistants: shown on their manager's card, outside the reporting rows. */
  declare assistantField: string;
  /** Field whose value draws a labelled region around the nodes sharing it. */
  declare groupField: string;
  /** Shows a strip of totals above the chart. */
  declare summary: boolean;
  declare summaryItems: WarOrgChartSummaryItem[] | undefined;
  /** Successors by node key; managers without one are flagged. */
  declare successors: Record<string, string[]> | undefined;
  /** Shows the details of the selected node beside the chart. */
  declare detailPanel: boolean;
  declare detailTemplate: ((record: unknown) => string[]) | undefined;
  /** Contact shortcuts: each reads a field of the record and becomes a link such as `mailto:`. */
  declare actions: WarOrgChartAction[] | undefined;
  /** `tree` (default) draws levels in rows; `radial` puts them on rings around the root. */
  declare layoutMode: 'tree' | 'radial';
  /** Double click or F2 on a node edits its name in place. */
  declare inlineEdit: boolean;
  /** Draws the `actions` as buttons inside each node; they do not select the node. */
  declare nodeActions: boolean;
  /** Shows an editable table of the same records beside the chart. */
  declare tableView: boolean;
  /** Fields shown as columns of the table view; defaults to name and title. */
  declare tableColumns: string[] | undefined;
  /** Sort of the table view. */
  declare tableSort: { field: string; dir: 'asc' | 'desc' } | undefined;
  /** Text the table view rows are filtered by. */
  declare tableFilter: string;
  /** Line height multiplier for node labels, for scripts with taller glyphs. */
  declare lineHeight: number;
  declare private editing: string;
  declare private tourIndex: number;
  declare private loaded: number;
  declare private editVersion: number;

  private tree: OrgTree = { roots: [], nodes: new Map(), issues: [] };
  private extra = new Map<string, unknown[]>();
  private reported = '';
  private layout: OrgLayout | undefined;
  private lastBox: ChartBox = { width: 360, height: 260 };
  private undoStack: unknown[][] = [];
  private redoStack: unknown[][] = [];
  private baseline: unknown[] | undefined;
  private usage: WarOrgChartUsage = {
    selections: 0,
    toggles: 0,
    searches: 0,
    edits: 0,
  };
  private categories: string[] = [];
  private dragging: string | undefined;
  private loading_ = new Set<string>();

  constructor() {
    super();
    this.idField = 'id';
    this.parentField = 'parent';
    this.labelField = 'name';
    this.titleField = 'title';
    this.photoField = '';
    this.badgeField = '';
    this.vacantField = '';
    this.tagsField = '';
    this.hasChildrenField = '';
    this.rollupField = '';
    this.colorBy = '';
    this.virtualRoot = '';
    this.orientation = 'top-down';
    this.siblingGap = 20;
    this.levelGap = 44;
    this.nodeWidth = 168;
    this.nodeHeight = 64;
    this.sizeMode = 'fixed';
    this.childLayout = 'row';
    this.parentAlign = 'center';
    this.connectorStyle = 'elbow';
    this.shape = 'card';
    this.levelBands = false;
    this.animated = false;
    this.autoFit = false;
    this.lod = false;
    this.lodThresholds = [0.6, 0.35];
    this.expandButton = true;
    this.showCount = true;
    this.avatarStack = false;
    this.collapsed = [];
    this.depth = 0;
    this.rootId = '';
    this.zoom = 1;
    this.pan = [0, 0];
    this.controls = false;
    this.minimap = false;
    this.breadcrumbs = false;
    this.draggable = false;
    this.tagFilter = '';
    this.filterMode = 'dim';
    this.searchFields = ['name', 'title'];
    this.treeKeys = false;
    this.assistantField = '';
    this.groupField = '';
    this.summary = false;
    this.detailPanel = false;
    this.layoutMode = 'tree';
    this.inlineEdit = false;
    this.nodeActions = false;
    this.tableView = false;
    this.tableFilter = '';
    this.writingMode = 'horizontal-tb';
    this.lineHeight = 1;
    this.editing = '';
    this.tourIndex = -1;
    this.legend = 'none';
    this.height = 0;
    this.loaded = 0;
    this.editVersion = 0;
    this.addEventListener('keydown', (e) => this.treeKey(e), true);
  }

  private treeKey(event: KeyboardEvent): void {
    const target = event.composedPath()[0] as Element | undefined;
    const key = (target?.closest?.('.mark') as SVGGElement | null)?.dataset[
      'key'
    ];
    if (!key || target?.localName === 'input') return;
    if (this.inlineEdit && event.key === 'F2') {
      event.preventDefault();
      event.stopPropagation();
      this.startEdit(key);
      return;
    }
    if (!this.treeKeys) return;
    const rtl = this.direction === 'rtl';
    const map: WarOrgChartKeymap = {
      parent: 'ArrowUp',
      child: 'ArrowDown',
      previous: rtl ? 'ArrowRight' : 'ArrowLeft',
      next: rtl ? 'ArrowLeft' : 'ArrowRight',
      toggle: '+',
      first: 'Home',
      ...this.keymap,
    };
    const node = this.node(key);
    if (!node) return;
    const base = this.top[0]?.depth ?? 0;
    const parent = node.parent ? this.node(node.parent) : undefined;
    const row = parent ? this.shownKids(parent, base) : this.top;
    const at = row.findIndex((n) => n.key === key);
    let next: string | undefined;
    switch (event.key) {
      case map.parent:
        next = parent && parent.key !== '__root__' ? parent.key : undefined;
        break;
      case map.child:
        next = this.shownKids(node, base)[0]?.key;
        break;
      case map.previous:
        next = row[at - 1]?.key;
        break;
      case map.next:
        next = row[at + 1]?.key;
        break;
      case map.first:
        next = this.top[0]?.key;
        break;
      case map.toggle:
        this.toggle(key);
        event.preventDefault();
        event.stopPropagation();
        return;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (next) this.focusItem(next);
  }

  /** Problems found in the current records. */
  get issues(): WarOrgChartIssue[] {
    return [...this.tree.issues];
  }

  validate(): WarOrgChartIssue[] {
    return this.issues;
  }

  private node(key: string): WarOrgChartNode | undefined {
    return this.tree.nodes.get(key);
  }

  private nameOf(node: WarOrgChartNode): string {
    return String((field(node.raw, this.labelField) as string) ?? node.key);
  }

  private titleOf(node: WarOrgChartNode): string {
    return String((field(node.raw, this.titleField) as string) ?? '');
  }

  private rollupOf(node: WarOrgChartNode): number {
    const own = toNumber(field(node.raw, this.rollupField)) ?? 0;
    return node.children.reduce((sum, k) => sum + this.rollupOf(k), own);
  }

  private tagsOf(node: WarOrgChartNode): string[] {
    const tags = this.tagsField ? field(node.raw, this.tagsField) : undefined;
    return Array.isArray(tags) ? tags.map(String) : [];
  }

  private categoryOf(node: WarOrgChartNode): string {
    if (!this.colorBy) return '';
    return str(field(node.raw, this.colorBy));
  }

  private matching(node: WarOrgChartNode, query: string): boolean {
    const text = query.trim().toLowerCase();
    return (
      !!text &&
      this.searchFields.some((f) =>
        str(field(node.raw, f)).toLowerCase().includes(text),
      )
    );
  }

  private passes(node: WarOrgChartNode): boolean {
    if (this.tagFilter && !this.tagsOf(node).includes(this.tagFilter))
      return false;
    return Object.entries(this.filters ?? {}).every(([name, wanted]) => {
      const value = field(node.raw, name);
      return Array.isArray(wanted)
        ? wanted.includes(value)
        : String(value) === String(wanted);
    });
  }

  private get filtering(): boolean {
    return !!this.tagFilter || Object.keys(this.filters ?? {}).length > 0;
  }

  /** The children of a node that are shown, after collapsing and depth. */
  private shownKids(node: WarOrgChartNode, base: number): WarOrgChartNode[] {
    if (this.collapsed.includes(node.key)) return [];
    if (this.depth > 0 && node.depth - base >= this.depth - 1) return [];
    if (this.hasChildrenField && !node.children.length) return [];
    const kids = this.reportsOf(node);
    return this.filtering && this.filterMode === 'hide'
      ? kids.filter((k) => this.subtreeHas(k))
      : kids;
  }

  private isAssistant(node: WarOrgChartNode): boolean {
    return !!this.assistantField && !!field(node.raw, this.assistantField);
  }

  /** Direct reports that sit in the reporting rows, without assistants. */
  private reportsOf(node: WarOrgChartNode): WarOrgChartNode[] {
    return this.assistantField
      ? node.children.filter((k) => !this.isAssistant(k))
      : node.children;
  }

  /** Assistants of a node, by key. */
  getAssistants(key: string): string[] {
    return (this.node(key)?.children ?? [])
      .filter((k) => this.isAssistant(k))
      .map((k) => k.key);
  }

  private subtreeHas(node: WarOrgChartNode): boolean {
    return this.passes(node) || node.children.some((k) => this.subtreeHas(k));
  }

  private get top(): WarOrgChartNode[] {
    const root = this.rootId ? this.node(this.rootId) : undefined;
    return root ? [root] : this.tree.roots;
  }

  protected override buildMarks(records: unknown[]): WarChartMark[] {
    this.tree = buildOrgTree(records, {
      idField: this.idField,
      parentField: this.parentField,
      childrenField: this.childrenField,
      labelField: this.labelField,
      vacantField: this.vacantField,
      keyFn: this.keyFn,
      virtualRoot: this.virtualRoot,
      extra: this.extra,
    });
    if (this.sort !== 'none') {
      const collator = new Intl.Collator(this.resolvedLocale, {
        numeric: true,
      });
      const order = (a: WarOrgChartNode, b: WarOrgChartNode) =>
        this.sort === 'label'
          ? collator.compare(this.nameOf(a), this.nameOf(b))
          : (this.sort === 'asc' ? 1 : -1) * (a.count - b.count);
      const sorted = (list: WarOrgChartNode[]) => {
        list.sort(order);
        list.forEach((n) => sorted(n.children));
      };
      sorted(this.tree.roots);
    }
    const report = this.tree.issues.map((i) => i.message).join('\n');
    if (report && report !== this.reported)
      this.emit('data-warning', { warnings: this.tree.issues });
    this.reported = report;
    this.categories = [];
    for (const node of this.tree.nodes.values()) {
      const category = this.categoryOf(node);
      if (category && !this.categories.includes(category))
        this.categories.push(category);
    }
    const marks: WarChartMark[] = [];
    const base = this.top[0]?.depth ?? 0;
    const visit = (node: WarOrgChartNode, siblings: number, at: number) => {
      const category = this.categoryOf(node);
      const index = Math.max(0, this.categories.indexOf(category));
      const mark: WarChartMark = {
        key: node.key,
        label: this.nameOf(node),
        value: this.rollupField ? this.rollupOf(node) : node.count,
        color: '',
        series: category || undefined,
        raw: node.raw,
      };
      mark.color = this.colorFor(mark, index);
      this.sizes.set(node.key, { siblings, at });
      marks.push(mark);
      const kids = this.shownKids(node, base);
      kids.forEach((kid, i) => visit(kid, kids.length, i + 1));
    };
    this.top.forEach((node, i) => visit(node, this.top.length, i + 1));
    return marks;
  }

  private stackedParents = new Set<string>();
  private filterLit = false;
  private sizes = new Map<string, { siblings: number; at: number }>();

  protected override legendKey(mark: WarChartMark): string {
    return mark.series ?? mark.key;
  }

  private direct(node: WarOrgChartNode): number {
    return node.children.length;
  }

  protected override describe(mark: WarChartMark): string {
    const node = this.node(mark.key);
    if (!node) return mark.label;
    const place = this.sizes.get(mark.key);
    const title = this.titleOf(node);
    const reports = this.direct(node);
    return [
      mark.label,
      title,
      node.vacant ? 'vacant position' : '',
      `level ${node.depth + 1}`,
      place ? `${place.at} of ${place.siblings}` : '',
      reports ? `${reports} direct reports` : '',
      this.rollupField ? `total ${this.formatValue(mark.value)}` : '',
    ]
      .filter(Boolean)
      .join(', ')
      .concat(this.delta(mark));
  }

  protected override compareValue(mark: WarChartMark): number | undefined {
    if (!this.compareData) return undefined;
    const before = this.compareTree().nodes.get(mark.key);
    return before ? before.count : undefined;
  }

  private compareCache: { data: unknown[]; tree: OrgTree } | undefined;

  private compareTree(): OrgTree {
    const data = this.compareData ?? [];
    if (this.compareCache?.data !== data)
      this.compareCache = {
        data,
        tree: buildOrgTree(data, {
          idField: this.idField,
          parentField: this.parentField,
          childrenField: this.childrenField,
          labelField: this.labelField,
          vacantField: this.vacantField,
          keyFn: this.keyFn,
          virtualRoot: '',
          extra: new Map(),
        }),
      };
    return this.compareCache.tree;
  }

  protected override tooltipContent(mark: WarChartMark): unknown {
    return this.tooltipFormat ? this.tooltipFormat(mark) : this.describe(mark);
  }

  override getTableData(): WarChartTableData {
    const text = this.text;
    return {
      header: [text.item, 'Direct reports', text.total],
      rows: this.visible().map((mark) => {
        const node = this.node(mark.key)!;
        return {
          key: mark.key,
          datum: mark.raw,
          category: [
            mark.label,
            this.titleOf(node),
            node.parent && node.parent !== '__root__'
              ? `reports to ${this.nameOf(this.node(node.parent)!)}`
              : '',
          ]
            .filter(Boolean)
            .join(', '),
          values: [this.direct(node), mark.value],
        };
      }),
    };
  }

  // Queries

  getStats(): WarOrgChartStats {
    const nodes = [...this.tree.nodes.values()];
    const managers = nodes.filter((n) => n.children.length);
    return {
      nodes: nodes.length,
      roots: this.tree.roots.length,
      leaves: nodes.length - managers.length,
      levels: Math.max(0, ...nodes.map((n) => n.depth + 1)),
      vacant: nodes.filter((n) => n.vacant).length,
      averageSpan: managers.length
        ? Math.round(
            (managers.reduce((s, n) => s + n.children.length, 0) /
              managers.length) *
              10,
          ) / 10
        : 0,
      largestSpan: Math.max(0, ...managers.map((n) => n.children.length)),
    };
  }

  /** Count of nodes and average span of control at each level. */
  getLayers(): { level: number; count: number; averageSpan: number }[] {
    const levels = new Map<number, WarOrgChartNode[]>();
    for (const n of this.tree.nodes.values())
      levels.set(n.depth, [...(levels.get(n.depth) ?? []), n]);
    return [...levels]
      .sort((a, b) => a[0] - b[0])
      .map(([level, list]) => ({
        level: level + 1,
        count: list.length,
        averageSpan:
          Math.round(
            (list.reduce((s, n) => s + n.children.length, 0) / list.length) *
              10,
          ) / 10,
      }));
  }

  /** Managers outside `spanLimits`. */
  getSpanIssues(): { key: string; span: number; kind: 'wide' | 'narrow' }[] {
    type Issue = { key: string; span: number; kind: 'wide' | 'narrow' };
    const [min, max] = this.spanLimits ?? [0, Infinity];
    return [...this.tree.nodes.values()]
      .filter((n) => n.children.length && n.key !== '__root__')
      .flatMap((n): Issue[] =>
        n.children.length > max
          ? [{ key: n.key, span: n.children.length, kind: 'wide' as const }]
          : n.children.length < min
            ? [{ key: n.key, span: n.children.length, kind: 'narrow' as const }]
            : [],
      );
  }

  relations(key: string): WarOrgChartRelations {
    const node = this.node(key);
    const manager = node?.parent;
    const parent = manager === undefined ? undefined : this.node(manager);
    return {
      manager,
      peers: (parent?.children ?? this.tree.roots)
        .filter((n) => n.key !== key)
        .map((n) => n.key),
      reports: node?.children.map((n) => n.key) ?? [],
      chain: chainOf(this.tree, key).slice(1),
    };
  }

  /** Keys from one node to another through their closest common manager. */
  tracePath(from: string, to: string): string[] {
    return pathBetween(this.tree, from, to);
  }

  /** Added, removed and re-parented nodes against `compareData`. */
  getDiff(): WarOrgChartDiff {
    const before = this.compareData ? this.compareTree() : undefined;
    const now = this.tree.nodes;
    if (!before) return { added: [], removed: [], moved: [] };
    return {
      added: [...now.keys()].filter((k) => !before.nodes.has(k)),
      removed: [...before.nodes.keys()].filter((k) => !now.has(k)),
      moved: [...now.values()]
        .filter((n) => before.nodes.has(n.key))
        .filter((n) => before.nodes.get(n.key)!.parent !== n.parent)
        .map((n) => n.key),
    };
  }

  getUsage(): WarOrgChartUsage {
    return { ...this.usage };
  }

  // Branches

  isCollapsed(key: string): boolean {
    return this.collapsed.includes(key);
  }

  toggle(key: string, open?: boolean): void {
    const node = this.node(key);
    if (!node) return;
    const lazy =
      !!this.hasChildrenField &&
      !node.children.length &&
      !!field(node.raw, this.hasChildrenField);
    open ??= this.isCollapsed(key) || lazy;
    this.usage.toggles++;
    if (open && lazy && this.loadChildren && !this.loading_.has(key)) {
      this.loading_.add(key);
      void this.loadChildren(node.raw)
        .then((records) => {
          this.extra.set(key, records);
          this.loaded++;
          this.emit('load', { key, count: records.length });
        })
        .finally(() => this.loading_.delete(key));
    }
    this.collapsed = open
      ? this.collapsed.filter((k) => k !== key)
      : [...this.collapsed, key];
    this.emit('toggle', { key, expanded: open });
  }

  expandAll(): void {
    this.collapsed = [];
    this.depth = 0;
  }

  collapseAll(): void {
    this.collapsed = [...this.tree.nodes.values()]
      .filter((n) => n.children.length)
      .map((n) => n.key);
  }

  setDepth(levels: number): void {
    this.collapsed = [];
    this.depth = Math.max(0, levels);
  }

  /** Shows only the branch under a node, or everything for an empty key. */
  setRoot(key: string): void {
    this.rootId = key && this.node(key) ? key : '';
    this.pan = [0, 0];
  }

  /** Expands the managers above a node, selects it and centres it. */
  focusNode(key: string): void {
    const chain = chainOf(this.tree, key).slice(1);
    this.collapsed = this.collapsed.filter((k) => !chain.includes(k));
    void this.updateComplete.then(() => {
      const placed = this.layout?.placed.find((p) => p.node.key === key);
      if (!placed) return;
      const z = this.effectiveZoom();
      const box = this.lastBox;
      const origin = this.origin();
      this.pan = [
        box.width / 2 - (placed.x + placed.width / 2) * z - origin[0],
        box.height / 2 - (placed.y + placed.height / 2) * z - origin[1],
      ];
      this.focusItem(key);
    });
  }

  /** Managers that have no successor named, when `successors` is set. */
  getSuccessionGaps(): string[] {
    if (!this.successors) return [];
    return [...this.tree.nodes.values()]
      .filter(
        (n) =>
          n.key !== '__root__' &&
          !n.vacant &&
          this.reportsOf(n).length > 0 &&
          !(this.successors![n.key] ?? []).length,
      )
      .map((n) => n.key);
  }

  /** The totals of the summary strip. */
  getSummary(): Record<WarOrgChartSummaryItem, number> {
    const stats = this.getStats();
    return {
      people: stats.nodes - stats.vacant,
      vacant: stats.vacant,
      levels: stats.levels,
      span: stats.largestSpan,
    };
  }

  /** The theme tokens the chart draws with, as resolved values or a CSS block. */
  exportChartTokens(
    format: 'object' | 'css' = 'object',
  ): string | Record<string, string> {
    const names = [
      '--war-color-surface',
      '--war-color-on-surface',
      '--war-color-border',
      '--war-color-primary',
      '--war-color-success',
      '--war-color-warning',
      '--war-color-danger',
      ...Array.from({ length: 12 }, (_, i) => `--war-chart-color-${i + 1}`),
    ];
    const style = getComputedStyle(this);
    const tokens = Object.fromEntries(
      names.map((n) => [n, style.getPropertyValue(n).trim()]),
    );
    return format === 'css'
      ? `:root {\n${Object.entries(tokens)
          .filter(([, v]) => v)
          .map(([k, v]) => `  ${k}: ${v};`)
          .join('\n')}\n}`
      : tokens;
  }

  private tourSteps: WarOrgChartTourStep[] = [];

  /** Walks through the given nodes one step at a time. */
  startTour(steps: WarOrgChartTourStep[]): void {
    this.tourSteps = steps.filter((s) => this.node(s.key));
    this.tourIndex = -1;
    if (this.tourSteps.length) this.stepTour(1);
  }

  get tourPosition(): { index: number; total: number } | undefined {
    return this.tourIndex < 0
      ? undefined
      : { index: this.tourIndex, total: this.tourSteps.length };
  }

  /** Moves the tour by one step; running past the last step ends it. */
  stepTour(direction: 1 | -1 = 1): void {
    if (this.tourIndex < 0 && direction === 1 && !this.tourSteps.length) return;
    const next = this.tourIndex + direction;
    if (next >= this.tourSteps.length) return this.endTour();
    if (next < 0) return;
    this.tourIndex = next;
    const step = this.tourSteps[next]!;
    this.highlightKeys = [step.key];
    this.focusNode(step.key);
    this.say(step.text ?? this.nameOf(this.node(step.key)!));
    this.emit('tour-step', { index: next, key: step.key });
  }

  endTour(): void {
    this.tourIndex = -1;
    this.highlightKeys = [];
  }

  /** Starts editing the name of a node in place. */
  startEdit(key: string): void {
    if (this.inlineEdit && this.node(key)) this.editing = key;
  }

  private finishEdit(key: string, value: string | undefined): void {
    if (this.editing !== key) return;
    this.editing = '';
    const name = value?.trim();
    if (name && name !== this.nameOf(this.node(key)!))
      this.edit(key, { [this.labelField]: name });
    this.focusItem(key);
  }

  /** Marks the chain of command of a node. */
  highlightPath(key: string): void {
    this.highlightKeys = key ? chainOf(this.tree, key) : [];
  }

  /** Marks nodes that match, expanding the branches that hide them. */
  search(query: string): string[] {
    this.usage.searches++;
    const found = [...this.tree.nodes.values()].filter((n) =>
      this.matching(n, query),
    );
    const open = new Set(
      found.flatMap((n) => chainOf(this.tree, n.key).slice(1)),
    );
    this.collapsed = this.collapsed.filter((k) => !open.has(k));
    this.highlightKeys = found.map((n) => n.key);
    return this.highlightKeys;
  }

  // View

  private effectiveZoom(): number {
    const size = this.layout;
    if (!this.autoFit || !size) return this.zoom;
    return Math.min(
      1,
      this.lastBox.width / size.width,
      this.lastBox.height / size.height,
    );
  }

  private origin(): [number, number] {
    const size = this.layout;
    if (!size) return [0, 0];
    const z = this.effectiveZoom();
    const free = (room: number, own: number) =>
      own < room || this.autoFit ? (room - own) / 2 : 0;
    return [
      free(this.lastBox.width, size.width * z),
      this.autoFit ? free(this.lastBox.height, size.height * z) : 0,
    ];
  }

  zoomIn(): void {
    this.autoFit = false;
    this.zoom = Math.min(3, Math.round((this.zoom + 0.2) * 100) / 100);
  }

  zoomOut(): void {
    this.autoFit = false;
    this.zoom = Math.max(0.2, Math.round((this.zoom - 0.2) * 100) / 100);
  }

  /** Scales the chart to fit its box. */
  fit(): void {
    const size = this.layout;
    this.autoFit = false;
    this.pan = [0, 0];
    this.zoom = size
      ? Math.round(
          Math.min(
            1,
            this.lastBox.width / size.width,
            this.lastBox.height / size.height,
          ) * 100,
        ) / 100
      : 1;
  }

  // Editing

  /** The records as a flat list, which every edit works on. */
  getRecords(): Record<string, unknown>[] {
    return [...this.tree.nodes.values()]
      .filter((n) => n.key !== '__root__')
      .map((n) => {
        const rest = { ...((n.raw ?? {}) as Record<string, unknown>) };
        delete rest[this.childrenField];
        return {
          ...rest,
          [this.idField]: n.key,
          [this.parentField]:
            n.parent && n.parent !== '__root__' ? n.parent : undefined,
        };
      });
  }

  private apply(records: unknown[], kind: string, detail: object): void {
    this.undoStack.push(this.data);
    this.redoStack = [];
    this.data = records;
    this.extra.clear();
    this.usage.edits++;
    this.emit('change', { kind, ...detail });
  }

  add(record: Record<string, unknown>, parent?: string): string {
    const id = String(
      str(record[this.idField]) || `new-${this.tree.nodes.size + 1}`,
    );
    this.apply(
      [
        ...this.getRecords(),
        { ...record, [this.idField]: id, [this.parentField]: parent },
      ],
      'add',
      { key: id, parent },
    );
    return id;
  }

  edit(key: string, patch: Record<string, unknown>): void {
    this.apply(
      this.getRecords().map((r) =>
        String(r[this.idField]) === key ? { ...r, ...patch } : r,
      ),
      'update',
      { key },
    );
  }

  /** Removes a node; its reports move up to its manager unless `subtree`. */
  removeNode(key: string, subtree = false): void {
    const node = this.node(key);
    if (!node) return;
    const gone = new Set<string>([key]);
    if (subtree) {
      const take = (n: WarOrgChartNode): void =>
        n.children.forEach((k) => {
          gone.add(k.key);
          take(k);
        });
      take(node);
    }
    this.apply(
      this.getRecords()
        .filter((r) => !gone.has(String(r[this.idField])))
        .map((r) =>
          String(r[this.parentField]) === key
            ? { ...r, [this.parentField]: node.parent }
            : r,
        ),
      'remove',
      { key },
    );
  }

  /** Makes `parent` the manager of `key`; refuses a move into its own branch. */
  move(key: string, parent: string | undefined): boolean {
    if (key === parent || (parent && chainOf(this.tree, parent).includes(key)))
      return false;
    this.apply(
      this.getRecords().map((r) =>
        String(r[this.idField]) === key
          ? { ...r, [this.parentField]: parent }
          : r,
      ),
      'move',
      { key, parent },
    );
    return true;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  undo(): void {
    const before = this.undoStack.pop();
    if (!before) return;
    this.redoStack.push(this.data);
    this.data = before;
    this.emit('change', { kind: 'undo' });
  }

  redo(): void {
    const after = this.redoStack.pop();
    if (!after) return;
    this.undoStack.push(this.data);
    this.data = after;
    this.emit('change', { kind: 'redo' });
  }

  /** Starts a what-if: edits can be committed or discarded together. */
  startScenario(): void {
    this.baseline = this.data;
    this.compareData = this.data;
  }

  get inScenario(): boolean {
    return this.baseline !== undefined;
  }

  commit(): void {
    this.baseline = undefined;
    this.compareData = undefined;
  }

  discard(): void {
    if (!this.baseline) return;
    this.data = this.baseline;
    this.baseline = undefined;
    this.compareData = undefined;
    this.undoStack = [];
    this.redoStack = [];
  }

  exportData(): string {
    return JSON.stringify(this.getRecords(), null, 2);
  }

  importData(text: string): boolean {
    try {
      const records: unknown = JSON.parse(text);
      if (!Array.isArray(records)) return false;
      this.apply(records, 'import', { count: records.length });
      return true;
    } catch {
      return false;
    }
  }

  protected override activate(mark: WarChartMark, extend = false): void {
    this.usage.selections++;
    super.activate(mark, extend);
  }

  // Drawing

  private sizeOf(node: WarOrgChartNode): { width: number; height: number } {
    const lines = this.lines(node);
    const longest = Math.max(...lines.map((l) => l.length), 4);
    const width =
      this.sizeMode === 'content'
        ? Math.min(280, Math.max(110, longest * 6.6 + 64))
        : this.nodeWidth;
    const base =
      this.shape === 'box'
        ? { width: this.nodeHeight + 24, height: this.nodeHeight + 24 }
        : { width, height: this.nodeHeight };
    return warOrgChartLabelBox(
      lines,
      this.writingMode.startsWith('vertical') ? 'vertical' : 'horizontal',
      this.lineHeight,
      base,
    );
  }

  private lines(node: WarOrgChartNode): string[] {
    if (this.nodeTemplate) return this.nodeTemplate(node.raw);
    const extra = (this.fields ?? []).map((f) => str(field(node.raw, f)));
    const tags = this.tagsOf(node).join(' · ');
    const assistants = this.getAssistants(node.key).map((k) =>
      this.nameOf(this.node(k)!),
    );
    const next = (this.successors?.[node.key] ?? []).map(
      (k) => this.node(k) && this.nameOf(this.node(k)!),
    );
    return [
      this.nameOf(node),
      node.vacant ? 'Vacant' : this.titleOf(node),
      ...extra,
      ...(tags ? [tags] : []),
      ...(assistants.length ? [`Assistant: ${assistants.join(', ')}`] : []),
      ...(next.length ? [`Successor: ${next.join(', ')}`] : []),
    ].filter(Boolean);
  }

  private onPan(event: PointerEvent): void {
    if (event.button !== 0) return;
    const start: [number, number] = [event.clientX, event.clientY];
    const from = this.pan;
    const move = (e: PointerEvent) =>
      (this.pan = [
        from[0] + e.clientX - start[0],
        from[1] + e.clientY - start[1],
      ]);
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  }

  private onDrag(event: PointerEvent, key: string): void {
    if (!this.draggable || event.button !== 0) return;
    this.dragging = key;
    const move = (e: PointerEvent) => {
      const over = this.target_(e);
      this.active = over && over !== key ? over : '';
    };
    const stop = (e: PointerEvent) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      const over = this.target_(e);
      this.active = '';
      this.dragging = undefined;
      if (over && over !== key) this.move(key, over);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
  }

  private target_(event: PointerEvent): string | undefined {
    const hit = (this.renderRoot as ShadowRoot)
      .elementsFromPoint?.(event.clientX, event.clientY)
      .find((e: Element) => e.classList.contains('mark')) as
      SVGGElement | undefined;
    return hit?.dataset['key'];
  }

  private card(
    mark: WarChartMark,
    index: number,
    p: WarOrgChartPlaced,
    zoom: number,
  ): SVGTemplateResult {
    const node = p.node;
    const rtl = this.direction === 'rtl';
    const lines = this.lines(node);
    const detail = !this.lod || zoom >= this.lodThresholds[0];
    const text = !this.lod || zoom >= this.lodThresholds[1];
    const photo = this.photoField
      ? (field(node.raw, this.photoField) as string | undefined)
      : undefined;
    const badge = this.badgeField ? str(field(node.raw, this.badgeField)) : '';
    const rule = this.highlightRules?.find((r) => r.when(node.raw));
    const diff = this.diffOf(node.key);
    const span = this.spanFlag(node);
    const gap = this.successors && this.getSuccessionGaps().includes(node.key);
    const round =
      this.shape === 'pill' ? p.height / 2 : this.shape === 'box' ? 14 : 8;
    const avatarX = rtl ? p.width - 26 : 26;
    const textX = rtl ? p.width - 50 : 50;
    const vertical = this.writingMode.startsWith('vertical');
    const showAvatar = detail && this.shape !== 'box' && !vertical;
    const ring =
      rule?.color ??
      (diff
        ? `var(--war-color-${diff === 'added' ? 'success' : 'warning'})`
        : span
          ? 'var(--war-color-danger)'
          : '');
    const kids = this.reportsOf(node);
    const shown = this.shownKids(node, this.top[0]?.depth ?? 0);
    const hasMore =
      !!kids.length ||
      (!!this.hasChildrenField && !!field(node.raw, this.hasChildrenField));
    const folded = hasMore && !shown.length;
    const loading = this.loading_.has(node.key);
    const button =
      this.expandButton && hasMore && detail
        ? svg`<g class="toggle" part="toggle" role="button" tabindex="0" aria-expanded=${String(!folded)}
            aria-label="${folded ? 'Expand' : 'Collapse'} ${mark.label}"
            transform="translate(${this.orientation === 'top-down' || this.orientation === 'bottom-up' ? (this.stackedParents.has(node.key) ? (rtl ? p.width - 12 : 12) : p.width / 2) : (this.orientation === 'start-end') !== rtl ? p.width : 0} ${this.orientation === 'bottom-up' ? 0 : this.orientation === 'top-down' ? p.height : p.height / 2})"
            @click=${(e: Event) => {
              e.stopPropagation();
              this.toggle(node.key);
            }}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                e.preventDefault();
                this.toggle(node.key);
              }
            }}>
            <circle r="10" style="fill:var(--war-color-surface);stroke:${mark.color};stroke-width:1.5"></circle>
            <text text-anchor="middle" dominant-baseline="central" style="font-size:10px;fill:var(--war-color-on-surface)">${loading ? '…' : folded ? (this.showCount ? `+${Math.max(0, node.count - (node.vacant ? 0 : 1)) || ''}` : '+') : '−'}</text>
          </g>`
        : '';
    const stackedKids =
      this.avatarStack && kids.length && detail
        ? kids
            .slice(0, 4)
            .map(
              (k, i) =>
                svg`<g transform="translate(${rtl ? 12 + i * 14 : p.width - 12 - i * 14} ${p.height - 10})"><circle r="8" style="fill:${mark.color};stroke:var(--war-color-surface);stroke-width:1.5"></circle><text text-anchor="middle" dominant-baseline="central" style="font-size:7px;fill:var(--war-color-surface)">${initials(this.nameOf(k))}</text></g>`,
            )
        : '';
    let actionX = 6;
    const actionButtons =
      this.nodeActions && detail
        ? this.getActionLinks(node.key).map((link) => {
            const w = link.label.length * 5.5 + 12;
            const x = actionX;
            actionX += w + 4;
            const run = (): void => {
              this.runAction(node.key, link.id);
            };
            return svg`<g class="node-action" part="node-action" role="button" tabindex="0"
              aria-label="${link.label}: ${mark.label}" transform="translate(${rtl ? p.width - x - w : x} ${p.height - 8})"
              @pointerdown=${(e: Event) => e.stopPropagation()}
              @dblclick=${(e: Event) => e.stopPropagation()}
              @click=${(e: Event) => {
                e.stopPropagation();
                run();
              }}
              @keydown=${(e: KeyboardEvent) => {
                e.stopPropagation();
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  run();
                }
              }}>
              <rect width=${w} height="16" rx="8"></rect>
              <text x=${w / 2} y="8" text-anchor="middle" dominant-baseline="central">${link.label}</text>
            </g>`;
          })
        : '';
    return svg`<g part="node" style="transform:translate(${p.x}px,${p.y}px);${this.animated ? 'transition:transform .35s ease' : ''}"
        @pointerdown=${(e: PointerEvent) => this.onDrag(e, node.key)}
        @dblclick=${() => this.startEdit(node.key)}>
      <rect class="shape" width=${p.width} height=${p.height} rx=${round}
        style="fill:var(--war-color-surface);stroke:${ring || 'var(--war-color-border)'};stroke-width:${ring ? 3 : 1};${node.vacant ? 'stroke-dasharray:5 3;' : ''}${this.dragging === node.key ? 'opacity:.5;' : ''}"></rect>
      <rect width="5" height=${p.height - round} x=${rtl ? p.width - 5 : 0} y=${round / 2} style="fill:${node.vacant ? 'var(--war-color-border)' : this.fill(mark, index)}"></rect>
      ${
        showAvatar
          ? photo
            ? svg`<image href=${photo} x=${avatarX - 16} y=${p.height / 2 - 16} width="32" height="32" preserveAspectRatio="xMidYMid slice" style="clip-path:circle(50%)" aria-hidden="true"></image>`
            : svg`<g aria-hidden="true"><circle cx=${avatarX} cy=${p.height / 2} r="16" style="fill:${node.vacant ? 'var(--war-color-border)' : mark.color}"></circle><text x=${avatarX} y=${p.height / 2} text-anchor="middle" dominant-baseline="central" style="font-size:11px;fill:var(--war-color-surface)">${node.vacant ? '?' : initials(mark.label)}</text></g>`
          : ''
      }
      ${
        text
          ? lines.slice(0, detail ? 4 : 1).map((line, i) => {
              const shown = Math.min(lines.length, detail ? 4 : 1);
              const step = 14 * Math.max(1, this.lineHeight);
              const offset = (i - (shown - 1) / 2) * step;
              const weight = i === 0 ? 700 : 400;
              if (vertical)
                return svg`<text class="vertical-label" writing-mode="vertical-rl" part=${i === 0 ? 'node-name' : 'node-title'} aria-hidden="true" x=${p.width / 2 - offset} y=${10}
                  dominant-baseline="central" style="font-size:${i === 0 ? 12 : 10.5}px;font-weight:${weight};fill:var(--war-color-on-surface);${i ? 'opacity:.75' : ''}">${clip(line, p.height - 14, i ? 5.6 : 6.4)}</text>`;
              return svg`<text part=${i === 0 ? 'node-name' : 'node-title'} aria-hidden="true" x=${showAvatar ? textX : p.width / 2} y=${p.height / 2 + offset}
                  text-anchor=${showAvatar ? (rtl ? 'end' : 'start') : 'middle'} dominant-baseline="central"
                  style="font-size:${i === 0 ? 12 : 10.5}px;font-weight:${weight};fill:var(--war-color-on-surface);${i ? 'opacity:.75' : ''}">${clip(line, p.width - (showAvatar ? 58 : 16), i ? 5.6 : 6.4)}</text>`;
            })
          : ''
      }
      ${
        badge && detail
          ? svg`<g aria-hidden="true" transform="translate(${rtl ? 6 : p.width - 6 - Math.max(18, badge.length * 6 + 8)} -7)"><rect width=${Math.max(18, badge.length * 6 + 8)} height="14" rx="7" style="fill:${mark.color}"></rect><text x=${Math.max(18, badge.length * 6 + 8) / 2} y="7" text-anchor="middle" dominant-baseline="central" style="font-size:9px;fill:var(--war-color-surface)">${badge}</text></g>`
          : ''
      }
      ${diff ? svg`<text aria-hidden="true" x=${p.width / 2} y="-4" text-anchor="middle" style="font-size:9px;fill:var(--war-color-on-surface)">${diff === 'added' ? 'new' : 'moved'}</text>` : ''}
      ${span ? svg`<text aria-hidden="true" x=${p.width / 2} y=${p.height + 11} text-anchor="middle" style="font-size:9px;fill:var(--war-color-danger)">${span}</text>` : ''}
      ${gap ? svg`<text aria-hidden="true" x=${p.width / 2} y=${p.height + (span ? 22 : 11)} text-anchor="middle" style="font-size:9px;fill:var(--war-color-warning)">no successor</text>` : ''}
      ${stackedKids}${button}${actionButtons}
      ${
        this.editing === node.key
          ? svg`<foreignObject x="4" y=${p.height / 2 - 13} width=${p.width - 8} height="26">
              <input class="inline-edit" aria-label="Name of ${mark.label}" .value=${this.nameOf(node)}
                @pointerdown=${(e: Event) => e.stopPropagation()}
                @click=${(e: Event) => e.stopPropagation()}
                @dblclick=${(e: Event) => e.stopPropagation()}
                @keydown=${(e: KeyboardEvent) => {
                  e.stopPropagation();
                  if (e.key === 'Enter')
                    this.finishEdit(
                      node.key,
                      (e.target as HTMLInputElement).value,
                    );
                  else if (e.key === 'Escape')
                    this.finishEdit(node.key, undefined);
                }}
                @blur=${(e: Event) =>
                  this.finishEdit(
                    node.key,
                    (e.target as HTMLInputElement).value,
                  )}>
            </foreignObject>`
          : ''
      }
    </g>`;
  }

  private diffOf(key: string): 'added' | 'moved' | '' {
    if (!this.compareData) return '';
    const before = this.compareTree().nodes.get(key);
    const now = this.node(key);
    if (!before) return 'added';
    return before.parent !== now?.parent ? 'moved' : '';
  }

  private spanFlag(node: WarOrgChartNode): string {
    if (!this.spanLimits || !node.children.length || node.key === '__root__')
      return '';
    const [min, max] = this.spanLimits;
    return node.children.length > max
      ? `span ${node.children.length} > ${max}`
      : node.children.length < min
        ? `span ${node.children.length} < ${min}`
        : '';
  }

  /** Pages a print of the whole chart needs; `fit` puts everything on one page. */
  getPrintPages(
    options: Parameters<typeof printPages>[1] = {},
  ): WarOrgChartPage[] {
    if (!this.layout) this.plan();
    return printPages(
      { width: this.layout?.width ?? 0, height: this.layout?.height ?? 0 },
      options,
    );
  }

  /** The links of the configured `actions` for one person; actions whose field is empty are left out. */
  getActionLinks(key: string): { id: string; label: string; href: string }[] {
    const node = this.node(key);
    if (!node) return [];
    return (this.actions ?? []).flatMap((action) => {
      const raw = field(node.raw, action.field);
      const value =
        typeof raw === 'string' || typeof raw === 'number'
          ? String(raw).trim()
          : '';
      if (!value) return [];
      const href = action.href
        ? action.href(value)
        : `${action.scheme ?? 'mailto'}:${value}`;
      return [{ id: action.id, label: action.label, href }];
    });
  }

  /**
   * Runs one action. `war-action` is cancelable; unless it is cancelled the
   * host's link is opened. The library sends nothing anywhere itself.
   */
  runAction(key: string, id: string): boolean {
    const link = this.getActionLinks(key).find((item) => item.id === id);
    if (!link) return false;
    if (this.emit('action', { key, id, href: link.href }, { cancelable: true }))
      this.ownerDocument.defaultView?.open(link.href, '_self');
    return true;
  }

  /** Rows of the table view, filtered and sorted; the chart and table share the same records. */
  getTableRows(
    options: {
      sort?: { field: string; dir: 'asc' | 'desc' };
      filter?: string;
    } = {},
  ): Record<string, unknown>[] {
    const sort = options.sort ?? this.tableSort;
    const query = (options.filter ?? this.tableFilter).trim().toLowerCase();
    const columns = this.columnsOf();
    let rows = this.getRecords().filter(
      (row) =>
        !query ||
        columns.some((c) =>
          warOrgChartText(row[c]).toLowerCase().includes(query),
        ),
    );
    if (sort) {
      const sign = sort.dir === 'desc' ? -1 : 1;
      rows = [...rows].sort(
        (a, b) =>
          sign *
          warOrgChartText(a[sort.field]).localeCompare(
            warOrgChartText(b[sort.field]),
            undefined,
            { numeric: true },
          ),
      );
    }
    return rows;
  }

  private columnsOf(): string[] {
    return this.tableColumns ?? [this.labelField, this.titleField];
  }

  /** Edits one cell of the table view; the chart redraws from the same records. */
  editCell(key: string, column: string, value: string): boolean {
    if (!this.node(key) || column === this.idField) return false;
    this.edit(key, { [column]: value });
    return true;
  }

  /** Sorts the table view by a column; the same column again flips the direction. */
  sortTable(column: string): void {
    const same = this.tableSort?.field === column;
    this.tableSort = {
      field: column,
      dir: same && this.tableSort?.dir === 'asc' ? 'desc' : 'asc',
    };
  }

  private tablePanel() {
    const columns = this.columnsOf();
    const rows = this.getTableRows();
    return html`<table
      class="org-table"
      part="table-view"
      aria-label="Chart data"
    >
      <thead>
        <tr>
          ${columns.map(
            (c) =>
              html`<th
                scope="col"
                aria-sort=${
                  this.tableSort?.field === c
                    ? this.tableSort.dir === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                }
              >
                <button type="button" @click=${() => this.sortTable(c)}>
                  ${c}
                </button>
              </th>`,
          )}
        </tr>
      </thead>
      <tbody>
        ${rows.map((row) => {
          const key = String(row[this.idField]);
          return html`<tr
            data-key=${key}
            aria-selected=${String(this.selected.includes(key))}
            @click=${() => (this.selected = [key])}
          >
            ${columns.map(
              (c) =>
                html`<td>
                  <input
                    aria-label="${c} of ${key}"
                    .value=${warOrgChartText(row[c])}
                    @change=${(e: Event) =>
                      this.editCell(
                        key,
                        c,
                        (e.target as HTMLInputElement).value,
                      )}
                  />
                </td>`,
            )}
          </tr>`;
        })}
      </tbody>
    </table>`;
  }

  override render() {
    const chart = super.render();
    return this.tableView
      ? html`<div class="org-split">${chart}${this.tablePanel()}</div>`
      : chart;
  }

  /** Places the shown nodes; runs before every render. */
  private plan(): void {
    const keys = new Set(this.visible().map((m) => m.key));
    const base = this.top[0]?.depth ?? 0;
    const layout = layoutOrgChart(
      this.top.filter((n) => keys.has(n.key)),
      {
        orientation: this.orientation,
        rtl: this.direction === 'rtl',
        siblingGap: this.siblingGap,
        levelGap: this.levelGap,
        childLayout: this.childLayout,
        overrides: this.layoutOverride ?? {},
        parentAlign: this.parentAlign,
        size: (n) => this.sizeOf(n),
        kids: (n) => this.shownKids(n, base).filter((k) => keys.has(k.key)),
        padding: 24,
        radial: this.layoutMode === 'radial',
      },
    );
    this.layout = layout;
    this.stackedParents = new Set(
      layout.placed.flatMap((p) =>
        p.stacked && p.node.parent ? [p.node.parent] : [],
      ),
    );
  }

  protected override plotBox(): ChartBox {
    const box = super.plotBox();
    const height =
      this.height > 0
        ? this.height
        : Math.max(
            160,
            Math.ceil(
              (this.layout?.height ?? 160) * this.effectiveZoomRaw() + 8,
            ),
          );
    this.lastBox = { width: box.width, height: height + this.stripHeight() };
    return this.lastBox;
  }

  private stripHeight(): number {
    return this.summary ? 26 : 0;
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (this.editing && changed.has('editing')) {
      const input =
        this.renderRoot.querySelector<HTMLInputElement>('.inline-edit');
      input?.focus?.();
      input?.select?.();
    }
  }

  private effectiveZoomRaw(): number {
    return this.autoFit ? 1 : this.zoom;
  }

  protected override draw(
    marks: WarChartMark[],
    box: ChartBox,
  ): SVGTemplateResult[] {
    const layout = this.layout ?? { placed: [], width: 0, height: 0 };
    const rtl = this.direction === 'rtl';
    const base = this.top[0]?.depth ?? 0;
    const z = this.effectiveZoom();
    const [ox, oy] = this.origin();
    const tx = ox + (this.autoFit ? 0 : this.pan[0]);
    const ty = oy + (this.autoFit ? 0 : this.pan[1]) + this.stripHeight();
    const at = new Map(layout.placed.map((p) => [p.node.key, p]));
    const lit = this.highlightKeys;
    const edges = layout.placed.flatMap((p) =>
      this.shownKids(p.node, base)
        .filter((k) => at.has(k.key))
        .map((k) => {
          const child = at.get(k.key)!;
          const hot = lit.includes(p.node.key) && lit.includes(k.key);
          return svg`<path part="connector" aria-hidden="true" d=${connectorPath(p, child, this.layoutMode === 'radial' ? 'straight' : this.connectorStyle, this.orientation, rtl)}
            style="fill:none;stroke:${hot ? 'var(--war-color-primary)' : 'var(--war-color-border)'};stroke-width:${hot ? 3 : 1.5}"></path>`;
        }),
    );
    const dotted = (this.links ?? []).flatMap((link) => {
      const a = at.get(link.from);
      const b = at.get(link.to);
      if (!a || !b) return [];
      const [x1, y1, x2, y2] = [
        a.x + a.width / 2,
        a.y + a.height / 2,
        b.x + b.width / 2,
        b.y + b.height / 2,
      ];
      const bend = Math.max(30, Math.abs(x2 - x1) * 0.25);
      return [
        svg`<path part="link" aria-hidden="true" d="M${x1} ${y1}Q${(x1 + x2) / 2 + bend} ${(y1 + y2) / 2} ${x2} ${y2}" style="fill:none;stroke:var(--war-color-on-surface);stroke-width:1.5;stroke-dasharray:4 4;opacity:.6"><title>${link.label ?? 'dotted line'}</title></path>`,
      ];
    });
    const bands = this.levelBands
      ? [...new Set(layout.placed.map((p) => p.node.depth))].map((level) => {
          const row = layout.placed.filter(
            (p) => p.node.depth === level && !p.stacked,
          );
          const vertical =
            this.orientation === 'top-down' || this.orientation === 'bottom-up';
          const start =
            Math.min(...row.map((p) => (vertical ? p.y : p.x))) - 12;
          const end =
            Math.max(
              ...row.map((p) => (vertical ? p.y + p.height : p.x + p.width)),
            ) + 12;
          const name =
            this.levelNames?.[level - base] ?? `Level ${level - base + 1}`;
          return svg`<g part="band" aria-hidden="true"><rect x=${vertical ? 0 : start} y=${vertical ? start : 0} width=${vertical ? layout.width : end - start} height=${vertical ? end - start : layout.height} style="fill:var(--war-color-on-surface);opacity:${(level - base) % 2 ? 0.07 : 0.02}"></rect>
            <text x=${vertical ? 4 : start + 4} y=${vertical ? start + 10 : 10} style="font-size:9px;fill:var(--war-color-on-surface);opacity:.6">${name}</text></g>`;
        })
      : [];
    const regions = this.groupField
      ? [
          ...new Set(
            layout.placed.map((p) => str(field(p.node.raw, this.groupField))),
          ),
        ]
          .filter(Boolean)
          .map((name) => {
            const mine = layout.placed.filter(
              (p) => str(field(p.node.raw, this.groupField)) === name,
            );
            const x1 = Math.min(...mine.map((p) => p.x)) - 10;
            const y1 = Math.min(...mine.map((p) => p.y)) - 18;
            const x2 = Math.max(...mine.map((p) => p.x + p.width)) + 10;
            const y2 = Math.max(...mine.map((p) => p.y + p.height)) + 10;
            return svg`<g part="group" role="group" aria-label=${`Group ${name}`}>
              <rect x=${x1} y=${y1} width=${x2 - x1} height=${y2 - y1} rx="10" style="fill:var(--war-color-on-surface);fill-opacity:.04;stroke:var(--war-color-border);stroke-width:1.5;stroke-dasharray:6 4"></rect>
              <text x=${x1 + 8} y=${y1 + 12} style="font-size:10px;font-weight:700;fill:var(--war-color-on-surface);opacity:.7">${name}</text></g>`;
          })
      : [];
    const cards = marks.flatMap((mark, i) => {
      const p = at.get(mark.key);
      return p ? [this.mark(mark, i, this.card(mark, i, p, z))] : [];
    });
    const out: SVGTemplateResult[] = [
      svg`<rect width=${box.width} height=${box.height} fill="transparent" style="cursor:${this.dragging ? 'grabbing' : 'grab'}" @pointerdown=${(e: PointerEvent) => this.onPan(e)}></rect>`,
      svg`<g style="transform:translate(${tx}px,${ty}px) scale(${z});transform-origin:0 0;${this.animated ? 'transition:transform .35s ease' : ''}">${bands}${regions}${edges}${dotted}${cards}</g>`,
    ];
    if (this.summary) out.push(this.summaryView(box));
    if (this.detailPanel && this.selected[0]) {
      const panel = this.detailView(this.selected[0], box);
      if (panel) out.push(panel);
    }
    if (this.tourIndex >= 0) out.push(this.tourView(box));
    if (this.controls) out.push(this.controlsView(box));
    if (this.minimap) out.push(this.minimapView(layout, box, z, tx, ty));
    if (this.breadcrumbs) out.push(this.crumbs());
    return out;
  }

  private summaryView(box: ChartBox): SVGTemplateResult {
    const totals = this.getSummary();
    const labels: Record<WarOrgChartSummaryItem, string> = {
      people: 'People',
      vacant: 'Vacant',
      levels: 'Levels',
      span: 'Widest span',
    };
    const items = this.summaryItems ?? ['people', 'vacant', 'levels', 'span'];
    const width = Math.min(130, (box.width - 16) / Math.max(1, items.length));
    return svg`<g part="summary" role="group" aria-label="Summary">${items.map(
      (item, i) =>
        svg`<g transform="translate(${8 + i * width} 4)"><rect width=${width - 6} height="20" rx="4" style="fill:var(--war-color-on-surface);fill-opacity:.06"></rect>
          <text x="6" y="14" style="font-size:10px;fill:var(--war-color-on-surface)">${labels[item]}: <tspan style="font-weight:700">${totals[item]}</tspan></text></g>`,
    )}</g>`;
  }

  private detailView(
    key: string,
    box: ChartBox,
  ): SVGTemplateResult | undefined {
    const node = this.node(key);
    if (!node) return undefined;
    const boss = node.parent ? this.node(node.parent) : undefined;
    const lines = this.detailTemplate
      ? this.detailTemplate(node.raw)
      : [
          this.nameOf(node),
          node.vacant ? 'Vacant position' : this.titleOf(node),
          ...(this.fields ?? []).map((f) => `${f}: ${str(field(node.raw, f))}`),
          boss && boss.key !== '__root__'
            ? `Reports to ${this.nameOf(boss)}`
            : 'Top of the chart',
          `${this.reportsOf(node).length} direct reports, ${Math.max(0, node.count - 1)} in all`,
          ...this.getActionLinks(key).map(
            (link) => `${link.label}: ${link.href}`,
          ),
        ];
    const shown = lines.filter(Boolean).slice(0, 8);
    const height = 12 + shown.length * 15;
    return svg`<g part="detail" role="region" aria-label=${`Details of ${this.nameOf(node)}`} transform="translate(8 ${box.height - height - 8})">
      <rect width="230" height=${height} rx="6" style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
      ${shown.map((line, i) => svg`<text x="10" y=${18 + i * 15} style="font-size:${i ? 10.5 : 12}px;font-weight:${i ? 400 : 700};fill:var(--war-color-on-surface)">${clip(line, 214, i ? 5.6 : 6.4)}</text>`)}</g>`;
  }

  private tourView(box: ChartBox): SVGTemplateResult {
    const step = this.tourSteps[this.tourIndex]!;
    const label = `${this.tourIndex + 1} of ${this.tourSteps.length}: ${step.text ?? this.nameOf(this.node(step.key)!)}`;
    return svg`<g part="tour" role="status" transform="translate(8 ${box.height - 30})">
      <rect width=${Math.min(box.width - 16, label.length * 6.2 + 20)} height="22" rx="6" style="fill:var(--war-color-primary)"></rect>
      <text x="10" y="15" style="font-size:11px;fill:var(--war-color-surface)">${label}</text></g>`;
  }

  private controlsView(box: ChartBox): SVGTemplateResult {
    const buttons: [string, string, () => void][] = [
      ['+', 'Zoom in', () => this.zoomIn()],
      ['−', 'Zoom out', () => this.zoomOut()],
      ['⤢', 'Fit to the box', () => this.fit()],
    ];
    return svg`<g part="controls">${buttons.map(
      ([glyph, label, run], i) =>
        svg`<g role="button" tabindex="0" aria-label=${label} transform="translate(${box.width - 20} ${14 + i * 24})" style="cursor:pointer"
          @click=${(e: Event) => {
            e.stopPropagation();
            run();
          }}
          @keydown=${(e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.stopPropagation();
              e.preventDefault();
              run();
            }
          }}>
          <rect x="-10" y="-10" width="20" height="20" rx="4" style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
          <text text-anchor="middle" dominant-baseline="central" style="font-size:12px;fill:var(--war-color-on-surface)">${glyph}</text></g>`,
    )}</g>`;
  }

  private minimapView(
    layout: OrgLayout,
    box: ChartBox,
    z: number,
    tx: number,
    ty: number,
  ): SVGTemplateResult {
    const w = 120;
    const h = 80;
    const s = Math.min((w - 8) / layout.width, (h - 8) / layout.height);
    const x0 = box.width - w - 8;
    const y0 = box.height - h - 8;
    return svg`<g part="minimap" aria-hidden="true" transform="translate(${x0} ${y0})">
      <rect width=${w} height=${h} style="fill:var(--war-color-surface);stroke:var(--war-color-border)"></rect>
      <g transform="translate(4 4) scale(${s})">${layout.placed.map((p) => svg`<rect x=${p.x} y=${p.y} width=${p.width} height=${p.height} style="fill:var(--war-color-on-surface);opacity:.45"></rect>`)}
      <rect x=${-tx / z} y=${-ty / z} width=${box.width / z} height=${box.height / z} style="fill:var(--war-color-primary);fill-opacity:.12;stroke:var(--war-color-primary);stroke-width:${2 / s}"></rect></g></svg>`;
  }

  private crumbs(): SVGTemplateResult {
    const chain = this.rootId ? chainOf(this.tree, this.rootId).reverse() : [];
    const trail = ['', ...chain];
    let x = 8;
    return svg`<g part="breadcrumb">${trail.map((key, i) => {
      const label = key ? this.nameOf(this.node(key)!) : 'All';
      const at = x;
      x += label.length * 6.4 + 20;
      return svg`<g role="button" tabindex="0" aria-label=${`Show ${label}`} transform="translate(${at} 14)" style="cursor:pointer"
        @click=${(e: Event) => {
          e.stopPropagation();
          this.setRoot(key);
        }}
        @keydown=${(e: KeyboardEvent) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.stopPropagation();
            e.preventDefault();
            this.setRoot(key);
          }
        }}>
        <text style="font-size:11px;fill:var(--war-color-on-surface);text-decoration:${i === trail.length - 1 ? 'none' : 'underline'}">${label}${i < trail.length - 1 ? ' ›' : ''}</text></g>`;
    })}</g>`;
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    const dim = this.filtering && this.filterMode === 'dim';
    if (dim) {
      const pass = [...this.tree.nodes.values()]
        .filter((n) => this.passes(n))
        .map((n) => n.key);
      if (pass.join() !== this.highlightKeys.join()) this.highlightKeys = pass;
    } else if (this.filterLit) this.highlightKeys = [];
    this.filterLit = dim;
    this.plan();
  }
}

defineWarElement('org-chart', WarOrgChart);

declare global {
  interface HTMLElementTagNameMap {
    'war-org-chart': WarOrgChart;
  }
}
