import { type TransferColumn } from './transfer-list-data-types.js';
import { type WarTransferListTemplateResult } from './transfer-list-api-types.js';
import { type TransferKey } from './transfer-model.js';
import { type PropertyDeclarations } from 'lit';
import { TransferListDragProperties } from './transfer-list-props-drag.js';

/** Declares the density, columns, groups, tree and responsive layout properties of the transfer list. */
export class TransferListLayoutProperties extends TransferListDragProperties {
  static override properties: PropertyDeclarations = {
    density: { reflect: true },
    viewMode: { attribute: 'view-mode' },
    columns: { attribute: false },
    showColumnHeaders: { type: Boolean, attribute: 'show-column-headers' },
    groupBy: { attribute: 'group-by' },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    groupsCollapsed: { attribute: false },
    groupSort: { attribute: false },
    groupHeaderTemplate: { attribute: false },
    groupSelectable: { type: Boolean, attribute: 'group-selectable' },
    treeMode: { type: Boolean, attribute: 'tree-mode' },
    childrenField: { attribute: 'children-field' },
    parentField: { attribute: 'parent-field' },
    expandedKeys: { attribute: false },
    targetTreeDisplay: { attribute: 'target-tree-display' },
    cascadeCheck: { attribute: 'cascade-check' },
    treeTransferMode: { attribute: 'tree-transfer-mode' },
    checkStrictly: { type: Boolean, attribute: 'check-strictly' },
    responsive: { type: Boolean },
    collapseBreakpoint: { type: Number, attribute: 'collapse-breakpoint' },
    collapseMode: { attribute: 'collapse-mode' },
    activeTab: { attribute: 'active-tab', reflect: true },
    textOverflow: { attribute: 'text-overflow' },
    showOverflowTooltip: { type: Boolean, attribute: 'show-overflow-tooltip' },
    tooltipTemplate: { attribute: false },
    onGroupToggle: { attribute: false },
    onTabChange: { attribute: false },
    onExpand: { attribute: false },
    onCollapse: { attribute: false },
  };

  declare density: 'compact' | 'standard' | 'comfortable' | 'spacious';

  declare viewMode: 'list' | 'table';

  declare columns: readonly TransferColumn[] | undefined;

  declare showColumnHeaders: boolean;

  declare groupBy: string | ((item: unknown) => string) | undefined;

  declare collapsibleGroups: boolean;

  declare groupsCollapsed: string[] | Record<string, string[]> | undefined;

  declare groupSort: ((a: string, b: string) => number) | undefined;

  declare groupHeaderTemplate:
    | ((ctx: {
        key: string;
        items: unknown[];
        checkedCount: number;
        collapsed: boolean;
      }) => WarTransferListTemplateResult | string)
    | undefined;

  declare groupSelectable: boolean;

  declare treeMode: boolean;

  declare childrenField: string;

  declare parentField: string | undefined;

  declare expandedKeys: TransferKey[] | undefined;

  declare targetTreeDisplay: 'tree' | 'flat';

  declare cascadeCheck: 'none' | 'down' | 'up' | 'both';

  declare treeTransferMode: 'leavesOnly' | 'parentsAndLeaves' | 'topMost';

  declare checkStrictly: boolean;

  declare responsive: boolean;

  declare collapseBreakpoint: number;

  declare collapseMode: 'tabs' | 'stack' | 'none';

  declare activeTab: 'source' | 'target';

  declare textOverflow: 'ellipsis' | 'wrap' | 'middle';

  declare showOverflowTooltip: boolean;

  declare tooltipTemplate: ((item: unknown) => string) | undefined;

  declare onGroupToggle:
    ((detail: Record<string, unknown>) => void) | undefined;

  declare onTabChange: ((detail: Record<string, unknown>) => void) | undefined;

  declare onExpand: ((detail: Record<string, unknown>) => void) | undefined;

  declare onCollapse: ((detail: Record<string, unknown>) => void) | undefined;

  constructor() {
    super();
    this.density = 'standard';
    this.viewMode = 'list';
    this.showColumnHeaders = true;
    this.childrenField = 'children';
    this.targetTreeDisplay = 'flat';
    this.cascadeCheck = 'both';
    this.treeTransferMode = 'leavesOnly';
    this.collapseBreakpoint = 480;
    this.collapseMode = 'tabs';
    this.activeTab = 'source';
    this.textOverflow = 'ellipsis';
  }
}
