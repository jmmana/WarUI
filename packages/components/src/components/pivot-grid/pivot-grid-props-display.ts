import type { WarPivotGridValuesPlacement, WarPivotGridTemplateResult, WarPivotGridConditionalA11y, WarPivotGridFormattingOptions, WarPivotGridDrillDownOptions, WarPivotGridLoadChildren } from './pivot-grid-state-types.js';
import type { WarPivotGridNullHandling } from './pivot-values.js';
import type { WarPivotGridCellRenderer, WarPivotGridCellRenderContext, WarPivotGridHeaderRenderer, WarPivotGridCornerContext } from './pivot-grid-render-types.js';
import type { WarPivotGridConditionalRule } from './pivot-rules.js';
import type { WarPivotGridRuleEditorOptions } from './pivot-rule-editor.js';
import type { WarPivotGridFormatPersistence } from './pivot-format-state.js';
import type { WarPivotGridClipboardOptions, WarPivotGridDrillThroughOptions, WarPivotGridSelectionOptions, WarPivotGridContextMenuOptions, WarPivotGridTooltipOptions, WarPivotGridCellTarget } from './pivot-interact.js';
import { PivotGridDataProps } from './pivot-grid-props-data.js';
import type { PropertyDeclarations } from 'lit';

/** Holds the value display, rendering, virtualization and performance properties of the pivot grid. */
export class PivotGridDisplayProps extends PivotGridDataProps {
  static override properties: PropertyDeclarations = {

    valuesPlacement: { attribute: 'values-placement' },
    valuesPosition: { attribute: 'values-position', type: Number },
    showValueHeader: { attribute: 'show-value-header', type: Boolean },
    nullHandling: { attribute: false },
    emptyCellText: { attribute: 'empty-cell-text' },
    locale: { attribute: 'locale' },
    cellRenderer: { attribute: false },
    cellRendererDestroy: { attribute: false },
    rowHeaderRenderer: { attribute: false },
    columnHeaderRenderer: { attribute: false },
    cornerRenderer: { attribute: false },
    conditionalRules: { attribute: false },
    ruleEditor: { attribute: false },
    conditionalA11y: { attribute: false },
    formatting: { attribute: false },
    formatPersistence: { attribute: false },
    clipboard: { attribute: false },
    drillDown: { attribute: false },
    drillThroughOptions: { attribute: false },
    selection: { attribute: false },
    contextMenu: { attribute: false },
    tooltip: { attribute: false },
    pinning: { attribute: false },
    breadcrumb: { attribute: false },
    stateSync: { attribute: false },
    hoverThrottleMs: { attribute: 'hover-throttle-ms', type: Number },
    rowVirtualization: { attribute: 'row-virtualization', type: Boolean },
    columnVirtualization: { attribute: 'column-virtualization', type: Boolean },
    rowHeight: { attribute: 'row-height', type: Number },
    columnWidth: { attribute: 'column-width', type: Number },
    rowBuffer: { attribute: 'row-buffer', type: Number },
    columnBuffer: { attribute: 'column-buffer', type: Number },
    adaptiveBuffer: { attribute: 'adaptive-buffer', type: Boolean },
    viewportHeight: { attribute: 'viewport-height', type: Number },
    viewportWidth: { attribute: 'viewport-width', type: Number },
    estimatedRowHeight: { attribute: 'estimated-row-height', type: Number },
    rowHeightMode: { attribute: 'row-height-mode' },
    getRowHeight: { attribute: false },
    columnWidthCallback: { attribute: false },
    aggregationCache: { attribute: 'aggregation-cache', type: Boolean },
    timeSliceMs: { attribute: 'time-slice-ms', type: Number },
    lazyBranches: { attribute: 'lazy-branches', type: Boolean },
    loadChildren: { attribute: false },
    childCountHint: { attribute: false },
    maxConcurrentLoads: { attribute: 'max-concurrent-loads', type: Number },
    loadPriority: { attribute: 'load-priority' },
    maxPivotCells: { attribute: 'max-pivot-cells', type: Number },
    maxColumnLeaves: { attribute: 'max-column-leaves', type: Number },
    resultGuardMode: { attribute: 'result-guard-mode' },
    budgetProfile: { attribute: 'budget-profile' },
    perfInstrumentation: { attribute: 'perf-instrumentation', type: Boolean },
    deferRenderOnFastScroll: {
      attribute: 'defer-render-on-fast-scroll',
      type: Boolean,
    },
    fastScrollThreshold: { attribute: 'fast-scroll-threshold', type: Number },
    placeholderRenderer: { attribute: false },
    memoryBudgetMB: { attribute: 'memory-budget-mb', type: Number },
  };


  declare valuesPlacement: WarPivotGridValuesPlacement;


  declare valuesPosition: number | undefined;


  declare showValueHeader: boolean;


  declare nullHandling: WarPivotGridNullHandling | undefined;


  declare emptyCellText: string;


  declare locale: string | undefined;


  declare cellRenderer: WarPivotGridCellRenderer | undefined;


  declare cellRendererDestroy:
    ((context: WarPivotGridCellRenderContext) => void) | undefined;


  declare rowHeaderRenderer: WarPivotGridHeaderRenderer | undefined;


  declare columnHeaderRenderer: WarPivotGridHeaderRenderer | undefined;


  declare cornerRenderer:
    | ((
        context: WarPivotGridCornerContext,
      ) => WarPivotGridTemplateResult | string)
    | undefined;


  declare conditionalRules: readonly WarPivotGridConditionalRule[];


  declare ruleEditor: WarPivotGridRuleEditorOptions | undefined;


  declare conditionalA11y: WarPivotGridConditionalA11y | undefined;


  declare formatting: WarPivotGridFormattingOptions | undefined;


  declare formatPersistence: WarPivotGridFormatPersistence | undefined;


  declare clipboard: WarPivotGridClipboardOptions | undefined;


  declare drillDown: WarPivotGridDrillDownOptions | undefined;


  declare drillThroughOptions: WarPivotGridDrillThroughOptions | undefined;


  declare selection: WarPivotGridSelectionOptions | undefined;


  declare contextMenu: WarPivotGridContextMenuOptions | undefined;


  declare tooltip: WarPivotGridTooltipOptions | undefined;


  declare pinning:
    | {
        enabled?: boolean;
        pinnedMembers?: readonly (readonly string[])[];
        filterCanHidePinned?: boolean;
      }
    | undefined;


  declare breadcrumb: { visible?: boolean } | undefined;


  declare stateSync:
    | {
        mode?: 'none' | 'storage';
        key?: string;
        adapter?: WarPivotGridFormatPersistence['adapter'];
      }
    | undefined;


  declare hoverThrottleMs: number;


  declare rowVirtualization: boolean;


  declare columnVirtualization: boolean;


  declare rowHeight: number;


  declare columnWidth: number;


  declare rowBuffer: number;


  declare columnBuffer: number;


  declare adaptiveBuffer: boolean;


  declare viewportHeight: number;


  declare viewportWidth: number;


  declare estimatedRowHeight: number;


  declare rowHeightMode: 'fixed' | 'measured' | 'callback';


  declare getRowHeight: ((index: number) => number) | undefined;


  declare columnWidthCallback: ((index: number) => number) | undefined;


  declare aggregationCache: boolean;


  declare timeSliceMs: number;


  declare lazyBranches: boolean;


  declare loadChildren: WarPivotGridLoadChildren | undefined;


  declare childCountHint:
    ((path: readonly string[]) => number | undefined) | undefined;


  declare maxConcurrentLoads: number;


  declare loadPriority: 'fifo' | 'viewportFirst';


  declare maxPivotCells: number | undefined;


  declare maxColumnLeaves: number | undefined;


  declare resultGuardMode: 'warn' | 'block';


  declare budgetProfile: string | undefined;


  declare perfInstrumentation: boolean;


  declare deferRenderOnFastScroll: boolean;


  declare fastScrollThreshold: number;


  declare placeholderRenderer:
    ((cell: WarPivotGridCellTarget) => string) | undefined;


  declare memoryBudgetMB: number | undefined;

  constructor() {
    super();
    this.valuesPlacement = 'columns';
    this.showValueHeader = false;
    this.emptyCellText = '';
    this.conditionalRules = [];
    this.hoverThrottleMs = 50;
    this.rowHeight = 28;
    this.columnWidth = 96;
    this.rowBuffer = 3;
    this.columnBuffer = 2;
    this.estimatedRowHeight = 28;
    this.rowHeightMode = 'fixed';
    this.aggregationCache = true;
    this.timeSliceMs = 0;
    this.maxConcurrentLoads = 4;
    this.loadPriority = 'fifo';
    this.resultGuardMode = 'warn';
    this.fastScrollThreshold = 2000;
  }
}
