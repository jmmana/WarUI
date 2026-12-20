import type { WarPivotGridTemplateResult, WarPivotGridValuesPlacement, WarPivotGridMemberAxis, WarPivotGridHeaderContext, WarPivotGridBranch, WarPivotGridLoadChildren, WarPivotGridDrillDownOptions, WarPivotGridMember, WarPivotGridCell, WarPivotGridInteractionState, WarPivotGridConditionalA11y, WarPivotGridFormattingOptions, WarPivotGridStorageAdapter, WarPivotGridExpansionState, WarPivotGridSetStateOptions, WarPivotGridSetStateResult, WarPivotGridStateOptions, WarPivotGridExportMenuItem, WarPivotGridPrintOptions, WarPivotGridChartTypeOptions, WarPivotGridChartBindSpec, WarPivotGridPivotState } from './pivot-grid-state-types.js';
import type { WarPivotGridExportOptions, WarPivotGridExportReport, WarPivotGridSheetModel, WarPivotGridCornerContext, WarPivotGridHeaderRenderer, WarPivotGridCellRenderContext, WarPivotGridCellRenderer, WarPivotGridHeaderTemplate, WarPivotGridLayoutStateSnapshot, WarPivotGridExpressionValidation, WarPivotGridPivotConfig, WarPivotGridDataSource, WarPivotGridPreserveState } from './pivot-grid-render-types.js';
import { layerStyles } from './pivot-grid-theme.js';
import { WarElement } from '../../base/war-element.js';
import { pivotGridStyles } from './pivot-grid-styles.js';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { PivotGridDataProps } from './pivot-grid-props-data.js';
import { PivotGridDisplayProps } from './pivot-grid-props-display.js';
import { PivotGridOutputProps } from './pivot-grid-props-output.js';
import { PivotGridCalculationProps } from './pivot-grid-props-calculation.js';
import { PivotGridLayoutProps } from './pivot-grid-props-layout.js';
import { PivotGridTableBodyBase } from './pivot-grid-base-table-body.js';


export type {
  WarPivotGridTemplateResult,
  WarPivotGridValuesPlacement,
  WarPivotGridMemberAxis,
  WarPivotGridHeaderContext,
  WarPivotGridBranch,
  WarPivotGridLoadChildren,
  WarPivotGridDrillDownOptions,
  WarPivotGridMember,
  WarPivotGridCell,
  WarPivotGridInteractionState,
  WarPivotGridConditionalA11y,
  WarPivotGridFormattingOptions,
  WarPivotGridStorageAdapter,
  WarPivotGridExpansionState,
  WarPivotGridSetStateOptions,
  WarPivotGridSetStateResult,
  WarPivotGridStateOptions,
  WarPivotGridMemberAxisState,
  WarPivotGridExportMenuItem,
  WarPivotGridPrintOptions,
  WarPivotGridChartTypeOptions,
  WarPivotGridChartBindSpec,
  WarPivotGridPivotState,
} from './pivot-grid-state-types.js';

export type {
  WarPivotGridExportOptions,
  WarPivotGridExportReport,
  WarPivotGridSheetModel,
  WarPivotGridCornerContext,
  WarPivotGridHeaderRenderer,
  WarPivotGridCellRenderContext,
  WarPivotGridCellRenderer,
  WarPivotGridHeaderTemplate,
  WarPivotGridLayoutStateSnapshot,
  WarPivotGridColumnResizeDetail,
  WarPivotGridExpressionValidation,
  WarPivotGridPivotConfig,
  WarPivotGridValueFieldChange,
  WarPivotGridStreamSource,
  WarPivotGridServerQuery,
  WarPivotGridMemberRequest,
  WarPivotGridServerCapabilities,
  WarPivotGridDataSource,
  WarPivotGridPreserveState,
} from './pivot-grid-render-types.js';

/**
 * A pivot table: aggregates records by row and column members.
 *
 * @element war-pivot-grid
 * @fires {CustomEvent} war-data-loaded - Data was bound: `{count}`.
 * @fires {CustomEvent} war-schema-inferred - Field types were inferred.
 * @fires {CustomEvent} war-data-quality-issues - Summary of data quality problems.
 * @fires {CustomEvent} war-load-start - An async load began.
 * @fires {CustomEvent} war-load-end - An async load ended: `{reason}`.
 * @fires {CustomEvent} war-data-error - A load or stream failed.
 * @fires {CustomEvent} war-changes-applied - A change set was applied.
 * @fires {CustomEvent} war-stream-status - Stream buffer status.
 * @fires {CustomEvent} war-state-reconciled - State was reconciled after a data change.
 * @fires {CustomEvent} war-layout-rejected - A field placement was rejected.
 * @fires {CustomEvent} war-worker-status - Worker state: ready or fallback.
 * @fires {CustomEvent} war-compute-progress - Worker computation progress.
 * @fires {CustomEvent} war-provider-error - A provider call failed.
 * @fires {CustomEvent} war-performance-report - Instrumentation report.
 * @fires {CustomEvent} war-cell-drill-through - Source records of a cell were requested.
 * @csspart cell - A value cell.
 * @csspart row-header - A row header cell.
 * @csspart column-header - A column header cell.
 * @cssprop --war-pivot-indent - Indent per row level.
 */
export class WarPivotGrid extends PivotGridTableBodyBase {

  static override styles = layerStyles([WarElement.styles, ...pivotGridStyles]);


  static override features = defineFeatures({
    levelMenu: {
      props: { levelMenu: undefined },
      load: () => import('./features/level-menu.js'),
    },
    print: {
      props: { printOptions: undefined },
      load: () => import('./features/print.js'),
    },
    exporting: {
      props: { exportOptions: undefined },
      load: () => import('./features/exporting.js'),
    },
    selectionSummary: {
      props: { selection: undefined },
      load: () => import('./features/selection-summary.js'),
    },
    breadcrumb: {
      props: { breadcrumb: undefined },
      load: () => import('./features/breadcrumb.js'),
    },
    tooltip: {
      props: { tooltip: undefined },
      load: () => import('./features/tooltip.js'),
    },
    drillThrough: {
      props: { drillThroughOptions: undefined },
      load: () => import('./features/drill-through.js'),
    },
    valueDialog: {
      props: { dialog: undefined },
      load: () => import('./features/value-dialog.js'),
    },
    legend: {
      props: { conditionalA11y: undefined },
      load: () => import('./features/legend.js'),
    },
    chartPicker: {
      props: { showChartTypePicker: undefined },
      load: () => import('./features/chart-picker.js'),
    },
    ruleEditor: {
      props: { ruleEditor: undefined },
      load: () => import('./features/rule-editor.js'),
    },
  });

  static override properties = {
    ...PivotGridDataProps.properties,
    ...PivotGridDisplayProps.properties,
    ...PivotGridOutputProps.properties,
    ...PivotGridCalculationProps.properties,
    ...PivotGridLayoutProps.properties,
  };
}



defineWarElement('pivot-grid', WarPivotGrid);


declare global {
  interface HTMLElementTagNameMap {
    'war-pivot-grid': WarPivotGrid;
  }
}
