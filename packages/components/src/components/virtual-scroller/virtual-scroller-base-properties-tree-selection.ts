import { VirtualScrollerPropertiesFocusTypeaheadBase } from './virtual-scroller-base-properties-focus-typeahead.js';

/** Declares the 38 properties from pinnedItems to renderRefreshIndicator. */
export abstract class VirtualScrollerPropertiesTreeSelectionBase extends VirtualScrollerPropertiesFocusTypeaheadBase {


  declare pinnedItems: number;

  declare pinLast: boolean;

  declare pinLastMode: 'always' | 'until-natural';

  declare indexRail: boolean;

  declare indexLabels: string[] | null;

  declare indexPosition: 'start' | 'end';

  declare emptyIndexBehavior: 'dim' | 'hide' | 'snap-to-next';

  declare railMapping: 'pixel' | 'group';

  declare railBubble: boolean;

  declare railAutoHide: number;

  declare tree: boolean;

  declare getChildren: ((node: unknown) => unknown[] | null | undefined) | null;

  declare hasChildren: ((node: unknown) => boolean) | null;

  declare expandedNodes: unknown[];

  declare indentSize: number;

  declare loadChildren: ((node: unknown) => Promise<unknown[]>) | null;

  declare cacheChildren: boolean;

  declare persistKey: string;

  declare trackBy: ((item: unknown, index: number) => unknown) | null;

  declare selectionMode: 'none' | 'single' | 'multiple';

  declare selectionBehavior: 'replace' | 'toggle';

  declare selectedKeys: Iterable<unknown> | null;

  declare controlledSelection: boolean;

  declare showCheckboxes: boolean;

  declare showSelectAll: boolean;

  declare itemDisabled: ((item: unknown, index: number) => boolean) | null;

  declare itemSelectable: ((item: unknown, index: number) => boolean) | null;

  declare disabledBehavior: 'skip-focus' | 'focus-only';

  declare maxSelection: number;

  declare pruneSelection: boolean;

  declare focusFallback: 'next' | 'previous' | 'none';

  declare focusModel: 'pinned' | 'roving' | 'activedescendant';

  declare scrollAnchor: 'first' | 'focused';

  declare dragHandleSelector: string;

  declare activeDescendantHost: HTMLElement | null;

  declare autoScroll: boolean;

  declare allowDeselect: boolean;

  declare renderRefreshIndicator:
    ((state: { pull: number; refreshing: boolean }) => unknown) | null;

  static override properties = {
    ...VirtualScrollerPropertiesFocusTypeaheadBase.properties,
    pinnedItems: { type: Number, attribute: 'pinned-items' },
    pinLast: { type: Boolean, attribute: 'pin-last' },
    pinLastMode: { attribute: 'pin-last-mode' },
    indexRail: { type: Boolean, attribute: 'index-rail' },
    indexLabels: { attribute: false },
    indexPosition: { attribute: 'index-position', reflect: true },
    emptyIndexBehavior: { attribute: 'empty-index-behavior' },
    railMapping: { attribute: 'rail-mapping' },
    railBubble: { type: Boolean, attribute: 'rail-bubble' },
    railAutoHide: { type: Number, attribute: 'rail-auto-hide' },
    tree: { type: Boolean },
    getChildren: { attribute: false },
    hasChildren: { attribute: false },
    expandedNodes: { attribute: false },
    indentSize: { type: Number, attribute: 'indent-size' },
    loadChildren: { attribute: false },
    cacheChildren: { type: Boolean, attribute: 'cache-children' },
    persistKey: { attribute: 'persist-key' },
    trackBy: { attribute: false },
    selectionMode: { attribute: 'selection-mode' },
    selectionBehavior: { attribute: 'selection-behavior' },
    selectedKeys: { attribute: false },
    controlledSelection: { type: Boolean, attribute: 'controlled-selection' },
    showCheckboxes: { type: Boolean, attribute: 'show-checkboxes' },
    showSelectAll: { type: Boolean, attribute: 'show-select-all' },
    itemDisabled: { attribute: false },
    itemSelectable: { attribute: false },
    disabledBehavior: { attribute: 'disabled-behavior' },
    maxSelection: { type: Number, attribute: 'max-selection' },
    pruneSelection: { type: Boolean, attribute: 'prune-selection' },
    focusFallback: { attribute: 'focus-fallback' },
    focusModel: { attribute: 'focus-model' },
    scrollAnchor: { attribute: 'scroll-anchor' },
    dragHandleSelector: { attribute: 'drag-handle-selector' },
    activeDescendantHost: { attribute: false },
    autoScroll: { type: Boolean, attribute: 'auto-scroll' },
    allowDeselect: { type: Boolean, attribute: 'allow-deselect' },
    renderRefreshIndicator: { attribute: false },
  };

  constructor() {
    super();
    this.pinnedItems = 0;
    this.pinLast = false;
    this.pinLastMode = 'always';
    this.indexRail = false;
    this.indexLabels = null;
    this.indexPosition = 'end';
    this.emptyIndexBehavior = 'dim';
    this.railMapping = 'pixel';
    this.railBubble = true;
    this.railAutoHide = 1500;
    this.tree = false;
    this.getChildren = null;
    this.hasChildren = null;
    this.expandedNodes = [];
    this.indentSize = 20;
    this.loadChildren = null;
    this.cacheChildren = true;
    this.persistKey = '';
    this.trackBy = null;
    this.selectionMode = 'none';
    this.selectionBehavior = 'replace';
    this.selectedKeys = null;
    this.controlledSelection = false;
    this.showCheckboxes = false;
    this.showSelectAll = false;
    this.itemDisabled = null;
    this.itemSelectable = null;
    this.disabledBehavior = 'skip-focus';
    this.maxSelection = 0;
    this.pruneSelection = true;
    this.focusFallback = 'next';
    this.focusModel = 'pinned';
    this.scrollAnchor = 'first';
    this.dragHandleSelector = '';
    this.activeDescendantHost = null;
    this.autoScroll = true;
    this.allowDeselect = false;
    this.renderRefreshIndicator = null;
  }
}
