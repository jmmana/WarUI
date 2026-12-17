import { OrgBaseLayoutProperties } from './org-base-layout-properties.js';
import { field } from '../chart-kit/chart-element.js';
import type { WarOrgChartAction, WarOrgChartSummaryItem, WarOrgChartKeymap } from './org-types.js';
import { node } from './org-nodes.js';
import { edit } from './org-mutations.js';
import { card } from './org-cards.js';

/** Propiedades reactivas de edición, arrastre, zoom, tour, acciones y paneles de `WarOrgChart`. */
export class OrgBaseInteractionProperties extends OrgBaseLayoutProperties {
  static override properties = {
    ...OrgBaseLayoutProperties.properties,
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

  /** Contact shortcuts: each reads a field of the record and becomes a link such as `mailto:`. */
  declare actions: WarOrgChartAction[] | undefined;

  /** `tree` (default) draws levels in rows; `radial` puts them on rings around the root. */
  declare layoutMode: 'tree' | 'radial';

  declare detailTemplate: ((record: unknown) => string[]) | undefined;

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

  constructor() {
    super();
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
    this.loaded = 0;
    this.editVersion = 0;
  }
}
