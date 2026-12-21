import { type PropertyDeclarations } from 'lit';

import { type TransferKey } from './transfer-model.js';

import { type TransferSearchOptions } from './transfer-search.js';

import {
  type WarTransferListTemplateResult,
  type TransferDropContext,
  type TransferDropVerdict,
} from './transfer-types.js';

import { type TransferSortField } from './transfer-data-types.js';

import { TransferFilterValidationProps } from './transfer-props-filter-validation.js';

/** Drag and drop, search and sort properties of the transfer list. */
export abstract class TransferDragSearchProps extends TransferFilterValidationProps {
  static override properties: PropertyDeclarations = {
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
    dragDrop: { attribute: false },
    transferMode: { attribute: 'transfer-mode' },
    reorderable: { attribute: false },
    dropPosition: { attribute: 'drop-position' },
    showMoveButtons: { type: Boolean, attribute: 'show-move-buttons' },
    moveButtons: { attribute: false },
    dropIndicator: { attribute: 'drop-indicator', reflect: true },
    renderDropIndicator: { attribute: false },
    multiDrag: { type: Boolean, attribute: 'multi-drag' },
    dragBadge: { attribute: false },
    dragHandle: { type: Boolean, attribute: 'drag-handle' },
    renderDragPreview: { attribute: false },
    autoScroll: { attribute: false },
    dragThreshold: { type: Number, attribute: 'drag-threshold' },
    cancelOnEscape: { type: Boolean, attribute: 'cancel-on-escape' },
    revertAnimation: { type: Boolean, attribute: 'revert-animation' },
    keyboardDrag: { attribute: false },
    announcements: { attribute: false },
    touch: { attribute: false },
    pointerTypes: { attribute: false },
    canDrop: { attribute: false },
    dropRules: { attribute: false },
    isItemDraggable: { attribute: false },
    pinnedField: { attribute: 'pinned-field' },
    onBeforeDrop: { attribute: false },
    dropValidation: { attribute: false },
    dragGroup: { attribute: false },
    acceptsTypes: { attribute: false },
    itemType: { attribute: false },
    controlled: { type: Boolean },
    onDragStart: { attribute: false },
    onDragEnd: { attribute: false },
    onDragCancel: { attribute: false },
    onReorder: { attribute: false },
    onDropRejected: { attribute: false },
    onDrop: { attribute: false },
    onTransfer: { attribute: false },
    onExternalDrop: { attribute: false },
    onExternalDragOut: { attribute: false },
    onOrderChange: { attribute: false },
    sourceSearch: { attribute: false },
    targetSearch: { attribute: false },
    searchOptions: { attribute: false },
    searchable: { type: Boolean },
    searchDebounce: { type: Number, attribute: 'search-debounce' },
    clearOnEscape: { type: Boolean, attribute: 'clear-on-escape' },
    showCounts: { type: Boolean, attribute: 'show-counts' },
    countFormat: { attribute: false },
    sortable: { type: Boolean },
    sortFields: { attribute: false },
    sortBy: { attribute: 'sort-by' },
  };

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
  declare dragDrop:
    | { enabled?: boolean; pointer?: boolean; keyboardGrab?: boolean }
    | undefined;
  declare transferMode: 'move' | 'copy';
  declare reorderable:
    | boolean
    | 'source'
    | 'target'
    | 'both'
    | 'none'
    | { source?: boolean; target?: boolean }
    | undefined;
  declare dropPosition: 'at-pointer' | 'end';
  declare showMoveButtons: boolean;
  declare moveButtons:
    { position?: 'side' | 'bottom'; showEdge?: boolean } | undefined;
  declare dropIndicator: 'line' | 'placeholder' | 'highlight';
  declare renderDropIndicator:
    | ((ctx: Record<string, unknown>) => WarTransferListTemplateResult | string)
    | undefined;
  declare multiDrag: boolean;
  declare dragBadge:
    boolean | { format?: (count: number) => string } | undefined;
  declare dragHandle: boolean;
  declare renderDragPreview:
    | ((ctx: {
        count: number;
        label: string;
      }) => WarTransferListTemplateResult | string)
    | undefined;
  declare autoScroll:
    boolean | { edgeSize?: number; maxSpeed?: number } | undefined;
  declare dragThreshold: number;
  declare cancelOnEscape: boolean;
  declare revertAnimation: boolean;
  declare keyboardDrag: { enabled?: boolean; grabKey?: string } | undefined;
  declare announcements:
    | Record<
        string,
        string | ((vars: Record<string, string | number>) => string)
      >
    | undefined;
  declare touch:
    | { activationDelay?: number; tolerance?: number; haptics?: boolean }
    | undefined;
  declare pointerTypes:
    { mouse?: boolean; pen?: boolean; touch?: boolean } | undefined;
  declare canDrop:
    ((ctx: TransferDropContext) => TransferDropVerdict) | undefined;
  declare dropRules:
    | ReadonlyArray<(ctx: TransferDropContext) => TransferDropVerdict>
    | undefined;
  declare isItemDraggable: ((item: unknown) => boolean) | undefined;
  declare pinnedField: string;
  declare onBeforeDrop:
    | ((ctx: TransferDropContext) => boolean | void | Promise<boolean | void>)
    | undefined;
  declare dropValidation: { mode?: 'blocking' | 'optimistic' } | undefined;
  declare dragGroup: string | { name: string } | undefined;
  declare acceptsTypes: readonly unknown[] | undefined;
  declare itemType: string | ((item: unknown) => unknown) | undefined;
  declare controlled: boolean;
  declare onDragStart: ((detail: Record<string, unknown>) => void) | undefined;
  declare onDragEnd: ((detail: Record<string, unknown>) => void) | undefined;
  declare onDragCancel: ((detail: Record<string, unknown>) => void) | undefined;
  declare onReorder: ((detail: Record<string, unknown>) => void) | undefined;
  declare onDropRejected:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onDrop: ((detail: Record<string, unknown>) => void) | undefined;
  declare onTransfer: ((detail: Record<string, unknown>) => void) | undefined;
  declare onExternalDrop:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onExternalDragOut:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare onOrderChange:
    ((detail: Record<string, unknown>) => void) | undefined;
  declare sourceSearch: TransferSearchOptions | undefined;
  declare targetSearch: TransferSearchOptions | undefined;
  declare searchOptions: TransferSearchOptions | undefined;
  declare searchable: boolean;
  declare searchDebounce: number;
  declare clearOnEscape: boolean;
  declare showCounts: boolean;
  declare countFormat:
    | string
    | ((counts: Record<string, number | boolean | string>) => string)
    | undefined;
  declare sortable: boolean;
  declare sortFields: readonly TransferSortField[] | undefined;
  declare sortBy: string | undefined;

  constructor() {
    super();
    this.transferMode = 'move';
    this.targetTreeDisplay = 'flat';
    this.cascadeCheck = 'both';
    this.treeTransferMode = 'leavesOnly';
    this.collapseBreakpoint = 480;
    this.collapseMode = 'tabs';
    this.activeTab = 'source';
    this.textOverflow = 'ellipsis';
    this.dropPosition = 'at-pointer';
    this.dropIndicator = 'line';
    this.multiDrag = true;
    this.dragThreshold = 4;
    this.cancelOnEscape = true;
    this.pinnedField = 'pinned';
    this.controlled = false;
    this.searchDebounce = 0;
  }
}
