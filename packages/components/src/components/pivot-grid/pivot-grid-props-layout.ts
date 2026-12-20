import type { WarPivotGridLayoutForm, WarPivotGridTotalPlacement, WarPivotGridFieldOption, WarPivotGridAutoSize, WarPivotGridViewMode } from './pivot-view.js';
import type { WarPivotGridHeaderTemplate } from './pivot-grid-render-types.js';
import type { WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import type { WarPivotGridResult, WarPivotGridValue } from './pivot-engine.js';
import { PivotLayoutController } from './pivot-layout-ui.js';
import type { ControllerHost } from './pivot-layout-controller-host.js';
import { PivotGridCalculationProps } from './pivot-grid-props-calculation.js';
import type { PropertyDeclarations } from 'lit';

/** Holds the header layout, column sizing and view properties of the pivot grid. */
export class PivotGridLayoutProps extends PivotGridCalculationProps {
  static override properties: PropertyDeclarations = {

    layoutForm: { attribute: 'layout-form', reflect: true },
    compactIndent: { attribute: 'compact-indent', type: Number },
    compactHeaderCaption: { attribute: 'compact-header-caption' },
    fieldHeaderCaptions: { attribute: false },
    mergeRepeatedHeaderCells: {
      attribute: 'merge-repeated-header-cells',
      type: Boolean,
    },
    repeatItemLabels: { attribute: 'repeat-item-labels', type: Boolean },
    repeatItemLabelsStyle: { attribute: 'repeat-item-labels-style' },
    rowSubtotals: { attribute: 'row-subtotals' },
    rowGrandTotal: { attribute: 'row-grand-total' },
    pinGrandTotal: { attribute: 'pin-grand-total', type: Boolean },
    grandTotalLabel: { attribute: 'grand-total-label' },
    subtotalLabelFormat: { attribute: 'subtotal-label-format' },
    columnSubtotals: { attribute: 'column-subtotals' },
    columnGrandTotal: { attribute: 'column-grand-total' },
    fieldOptions: { attribute: false },
    suppressEmptyRows: { attribute: 'suppress-empty-rows', type: Boolean },
    suppressEmptyColumns: {
      attribute: 'suppress-empty-columns',
      type: Boolean,
    },
    treatZeroAsEmpty: { attribute: 'treat-zero-as-empty', type: Boolean },
    autoSizeColumns: { attribute: 'auto-size-columns' },
    autoSizeOn: { attribute: false },
    minColumnWidth: { attribute: 'min-column-width', type: Number },
    maxColumnWidth: { attribute: 'max-column-width', type: Number },
    resizableColumns: { attribute: 'resizable-columns', type: Boolean },
    resizeGroupMode: { attribute: 'resize-group-mode' },
    freezeColumnHeaders: { attribute: 'freeze-column-headers', type: Boolean },
    stickyOffsetTop: { attribute: 'sticky-offset-top', type: Number },
    freezeRowHeaders: { attribute: false },
    frozenShadow: { attribute: 'frozen-shadow', type: Boolean },
    wrapHeaderText: { attribute: 'wrap-header-text', type: Boolean },
    headerMaxLines: { attribute: 'header-max-lines', type: Number },
    autoHeaderHeight: { attribute: 'auto-header-height', type: Boolean },
    viewMode: { attribute: 'view-mode', reflect: true },
    flatIncludeTotals: { attribute: 'flat-include-totals', type: Boolean },
    preserveExpandOnRefresh: {
      attribute: 'preserve-expand-on-refresh',
      type: Boolean,
    },
    initialExpandDepth: { attribute: 'initial-expand-depth', type: Number },
    headerContextMenu: { attribute: 'header-context-menu', type: Boolean },
    rowHeaderTemplate: { attribute: false },
    columnHeaderTemplate: { attribute: false },
    expandToggleTemplate: { attribute: false },
    subtotalRowTemplate: { attribute: false },
    levelMenu: { state: true },
    widthsTick: { state: true },
    label: {},
    emptyText: { attribute: 'empty-text' },
    loading: { type: Boolean, reflect: true },
    result: { state: true },
    dialog: { state: true },
  };

  /** @internal */
  readonly layoutController: PivotLayoutController;


  declare layoutForm: WarPivotGridLayoutForm;


  declare compactIndent: number;


  declare compactHeaderCaption: string | undefined;


  declare fieldHeaderCaptions: Readonly<Record<string, string>> | undefined;


  declare mergeRepeatedHeaderCells: boolean;


  declare repeatItemLabels: boolean;


  declare repeatItemLabelsStyle: 'repeat' | 'muted';


  declare rowSubtotals: WarPivotGridTotalPlacement | undefined;


  declare rowGrandTotal: WarPivotGridTotalPlacement;


  declare pinGrandTotal: boolean;


  declare grandTotalLabel: string;


  declare subtotalLabelFormat: string;


  declare columnSubtotals: WarPivotGridTotalPlacement | undefined;


  declare columnGrandTotal: WarPivotGridTotalPlacement;


  declare fieldOptions:
    Readonly<Record<string, WarPivotGridFieldOption>> | undefined;


  declare suppressEmptyRows: boolean;


  declare suppressEmptyColumns: boolean;


  declare treatZeroAsEmpty: boolean;


  declare autoSizeColumns: WarPivotGridAutoSize;


  declare autoSizeOn: readonly ('load' | 'expand' | 'dataChange')[] | undefined;


  declare minColumnWidth: number;


  declare maxColumnWidth: number;


  declare resizableColumns: boolean;


  declare resizeGroupMode: 'leaf' | 'proportional';


  declare freezeColumnHeaders: boolean;


  declare stickyOffsetTop: number;


  declare freezeRowHeaders: boolean | number | undefined;


  declare frozenShadow: boolean;


  declare wrapHeaderText: boolean;


  declare headerMaxLines: number;


  declare autoHeaderHeight: boolean;


  declare viewMode: WarPivotGridViewMode;


  declare flatIncludeTotals: boolean;


  declare preserveExpandOnRefresh: boolean;


  declare initialExpandDepth: number | undefined;


  declare headerContextMenu: boolean;


  declare rowHeaderTemplate: WarPivotGridHeaderTemplate | undefined;


  declare columnHeaderTemplate: WarPivotGridHeaderTemplate | undefined;


  declare expandToggleTemplate: WarPivotGridHeaderTemplate | undefined;


  declare subtotalRowTemplate: WarPivotGridHeaderTemplate | undefined;


  /** @internal */
  declare levelMenu:
    { axis: WarPivotGridMemberAxis; level: number } | undefined;


  /** @internal */
  declare widthsTick: number;


  declare label: string;


  declare emptyText: string;


  declare loading: boolean;


  declare result: WarPivotGridResult | undefined;


  /** @internal */
  declare dialog:
    | {
        id: string;
        draft: Partial<WarPivotGridValue>;
        error?: string;
        opener: Element | null;
      }
    | undefined;

  constructor() {
    super();
    this.layoutForm = 'compact';
    this.compactIndent = 16;
    this.mergeRepeatedHeaderCells = false;
    this.repeatItemLabels = false;
    this.repeatItemLabelsStyle = 'repeat';
    this.rowGrandTotal = 'bottom';
    this.pinGrandTotal = false;
    this.grandTotalLabel = 'Grand Total';
    this.subtotalLabelFormat = '{label} Total';
    this.columnGrandTotal = 'bottom';
    this.suppressEmptyRows = false;
    this.suppressEmptyColumns = false;
    this.treatZeroAsEmpty = false;
    this.autoSizeColumns = 'none';
    this.minColumnWidth = 48;
    this.maxColumnWidth = 480;
    this.resizableColumns = false;
    this.resizeGroupMode = 'leaf';
    this.freezeColumnHeaders = true;
    this.stickyOffsetTop = 0;
    this.frozenShadow = false;
    this.wrapHeaderText = false;
    this.headerMaxLines = 2;
    this.autoHeaderHeight = true;
    this.viewMode = 'pivot';
    this.flatIncludeTotals = false;
    this.preserveExpandOnRefresh = false;
    this.headerContextMenu = true;
    this.widthsTick = 0;
    this.label = 'Pivot grid';
    this.emptyText = 'No data';
    this.loading = false;
    this.layoutController = new PivotLayoutController(this as unknown as ControllerHost);
  }
}
