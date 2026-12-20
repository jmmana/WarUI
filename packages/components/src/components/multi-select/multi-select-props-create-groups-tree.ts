import type { MultiSelectBulkTemplates, MultiSelectCommand } from './ms-commands.js';
import type { MultiSelectGroupOrder, MultiSelectNode, MultiSelectTreeStrategy } from './ms-tree.js';
import type { MultiSelectPasteSummary } from './ms-create.js';
import type { MultiSelectGroupDef } from './ms-options.js';
import type { MultiSelectExpandTrigger } from './ms-nested.js';
import type { PropertyDeclarations } from 'lit';
import { MultiSelectPropsKeyboardLimits } from './multi-select-props-keyboard-limits.js';

export class MultiSelectPropsCreateGroupsTree extends MultiSelectPropsKeyboardLimits {
  static override properties: PropertyDeclarations = {
    openOn: { attribute: false },
    applyMode: { reflect: true, attribute: 'apply-mode' },
    panelAnimation: {
      type: Boolean,
      reflect: true,
      attribute: 'panel-animation',
    },
    positionStrategy: { reflect: true, attribute: 'position-strategy' },
    commands: { attribute: false },
    toolbar: { type: Boolean },
    bulkTemplates: { attribute: false },
    groupOrder: { attribute: false },
    optionSort: { attribute: false },
    selectedFirst: { type: Boolean, attribute: 'selected-first' },
    groupLimits: { attribute: false },
    treeData: { attribute: false },
    cascade: { type: Boolean },
    treeStrategy: { attribute: 'tree-strategy' },
    indentSize: { type: Number, attribute: 'indent-size' },
    groupHeaderHeight: { type: Number, attribute: 'group-header-height' },
    groupJumpKeys: { attribute: false },
    panelLayout: { attribute: 'panel-layout', reflect: true },
    columnWidth: { type: Number, attribute: 'column-width' },
    expandTrigger: { attribute: 'expand-trigger' },
    loadChildren: { attribute: false },
    loadingNodes: { state: true },
    failedNodes: { state: true },
    maxDepth: { type: Number, attribute: 'max-depth' },
    groups: { attribute: false },
    filterPlacement: { attribute: 'filter-placement' },
    createdBadge: { type: Boolean, attribute: 'created-badge' },
    createdBadgeText: { attribute: 'created-badge-text' },
    createRowPosition: { attribute: 'create-row-position' },
    createRowTemplate: { attribute: 'create-row-template' },
    hideCreateOnExact: { type: Boolean, attribute: 'hide-create-on-exact' },
    createdTick: { state: true },
    keyHelp: { type: Boolean, attribute: 'key-help' },
    helpOpen: { state: true },
    createScope: { attribute: 'create-scope' },
    entryError: { state: true },
  };

  /** Shift+? opens a list of the active shortcuts (A12-F28). */
  declare keyHelp: boolean;

  declare private helpOpen: boolean;

  /** selection (default), options (append for this session) or emit (host persists). */
  declare createScope: 'selection' | 'options' | 'emit';

  declare entryError: string;

  /** Values whose createHandler has not settled. */
  pendingValues: ReadonlySet<unknown> = new Set();

  /** Entries whose createHandler failed and can be retried. */
  failedEntries: readonly string[] = [];

  /** Result of the last bulk paste. */
  lastPasteSummary: MultiSelectPasteSummary | undefined;

  private readonly pendingControllers = new Map<unknown, AbortController>();

  /** Marks chips created in this session with a badge. */
  declare createdBadge: boolean;

  declare createdBadgeText: string;

  /** Where the Create row sits in the list. */
  declare createRowPosition: 'first' | 'last';

  /** Label of the Create row; {text} is the typed text. */
  declare createRowTemplate: string;

  /** Hide the Create row when the typed text equals an existing option. */
  declare hideCreateOnExact: boolean;

  declare createdTick: number;

  /** Values created (not picked from options) in this session. */
  createdValues: ReadonlySet<unknown> = new Set();

  /** Group ids, order and disabled state defined apart from the options. */
  declare groups: readonly MultiSelectGroupDef[];

  /** 'input' types inline in the chip field; 'panel' adds a search box in the panel. */
  declare filterPlacement: 'input' | 'panel';

  declare groupOrder: MultiSelectGroupOrder;

  /** Comparator for options inside a group. */
  declare optionSort: ((a: unknown, b: unknown) => number) | undefined;

  /** Float selected options to the top of their group. */
  declare selectedFirst: boolean;

  /** Per-group maximum selected count, by group key. */
  declare groupLimits: Readonly<Record<string, number>>;

  /** Hierarchy for tree selection (selection holds leaf ids). */
  declare treeData: readonly MultiSelectNode[];

  /** Checking a parent checks its descendants. */
  declare cascade: boolean;

  declare treeStrategy: MultiSelectTreeStrategy;

  /** Left padding per tree level in px. */
  declare indentSize: number;

  /** Height of a group header row in px, used to place groups in a long list. */
  declare groupHeaderHeight: number;

  /** Keys that jump to the previous and next group; off when undefined. */
  declare groupJumpKeys: readonly [string, string] | undefined;

  /** Panel layout of a tree: one indented list or cascading columns. */
  declare panelLayout: 'list' | 'columns';

  /** Width of one cascading column in px. */
  declare columnWidth: number;

  /** What opens the next column: click or hover. */
  declare expandTrigger: MultiSelectExpandTrigger;

  /** Loads the children of a tree node on first expand. */
  declare loadChildren:
    | ((node: MultiSelectNode) => Promise<readonly MultiSelectNode[]>)
    | undefined;

  /** Ids of nodes whose children are loading. */
  declare loadingNodes: ReadonlySet<unknown>;

  /** Ids of nodes whose last child load failed. */
  declare failedNodes: ReadonlySet<unknown>;

  /** Deepest tree level that is shown; deeper children are cut. */
  declare maxDepth: number;

  /** Custom bulk commands shown in the toolbar. */
  declare commands: readonly MultiSelectCommand[];

  /** Show a toolbar with the selection count and commands when anything is selected. */
  declare toolbar: boolean;

  /** Plural templates for the toolbar count ({n}). */
  declare bulkTemplates: MultiSelectBulkTemplates;

  /** Which interactions open the panel. */
  declare openOn: readonly ('click' | 'focus' | 'type')[];

  /** deferred keeps changes as a draft until apply(). */
  declare applyMode: 'immediate' | 'deferred';

  /** Fade/scale the panel in (off under prefers-reduced-motion). */
  declare panelAnimation: boolean;

  declare positionStrategy: 'absolute' | 'fixed';

  constructor() {
    super();
    this.keyHelp = false;
    this.helpOpen = false;
    this.createScope = 'selection';
    this.entryError = '';
    this.createdBadge = false;
    this.createdBadgeText = 'New';
    this.createRowPosition = 'last';
    this.createRowTemplate = 'Create "{text}"';
    this.hideCreateOnExact = true;
    this.createdTick = 0;
    this.groups = [];
    this.filterPlacement = 'input';
    this.groupOrder = 'source';
    this.optionSort = undefined;
    this.selectedFirst = false;
    this.groupLimits = {};
    this.treeData = [];
    this.cascade = true;
    this.treeStrategy = 'leaves';
    this.indentSize = 16;
    this.groupHeaderHeight = 28;
    this.groupJumpKeys = undefined;
    this.panelLayout = 'list';
    this.columnWidth = 200;
    this.expandTrigger = 'click';
    this.loadChildren = undefined;
    this.loadingNodes = new Set();
    this.failedNodes = new Set();
    this.maxDepth = Infinity;
    this.commands = [];
    this.toolbar = false;
    this.bulkTemplates = { one: '{n} selected', other: '{n} selected' };
    this.openOn = ['click', 'type'];
    this.applyMode = 'immediate';
    this.panelAnimation = false;
    this.positionStrategy = 'absolute';
  }
}
