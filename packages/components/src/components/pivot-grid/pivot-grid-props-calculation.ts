import type { WarPivotGridCalculatedField, WarPivotGridExpressionLimits } from './pivot-calc.js';
import type { WarPivotGridCalculatedItem } from './pivot-engine.js';
import type { WarPivotGridReportFilter, WarPivotGridEvaluationStage, WarPivotGridStateStorage } from './pivot-filter-model.js';
import { PivotGridOutputProps } from './pivot-grid-props-output.js';
import type { PropertyDeclarations } from 'lit';

/** Holds the calculation and filter properties of the pivot grid. */
export class PivotGridCalculationProps extends PivotGridOutputProps {
  static override properties: PropertyDeclarations = {

    calculatedFields: { attribute: false },
    calculatedItems: { attribute: false },
    expressionLimits: { attribute: false },
    allowValueFieldConfig: {
      attribute: 'allow-value-field-config',
      type: Boolean,
    },
    allowedAggregates: { attribute: false },
    headerSortEnabled: { attribute: 'header-sort-enabled', type: Boolean },
    reportFilters: { attribute: false },
    totalsMode: { attribute: 'totals-mode' },
    allowMultipleFiltersPerField: {
      attribute: 'allow-multiple-filters-per-field',
      type: Boolean,
    },
    filterEvaluationOrder: { attribute: false },
    filterIndicator: { attribute: false },
    filterSummaryBar: { attribute: false },
    filterDescriptions: { attribute: false },
    stateStorage: { attribute: false },
    stateStorageKey: { attribute: 'state-storage-key' },
    requestDebounceMs: { attribute: 'request-debounce-ms', type: Number },
    slicerContainer: { attribute: false },
    requestError: { state: true },
    filterTick: { state: true },
  };


  declare calculatedFields: readonly WarPivotGridCalculatedField[];


  declare calculatedItems: readonly WarPivotGridCalculatedItem[];


  declare expressionLimits: WarPivotGridExpressionLimits | undefined;


  declare allowValueFieldConfig: boolean;


  declare allowedAggregates: readonly string[] | undefined;


  declare headerSortEnabled: boolean;


  declare reportFilters: readonly WarPivotGridReportFilter[] | undefined;


  declare totalsMode: 'visible' | 'all';


  declare allowMultipleFiltersPerField: boolean;


  declare filterEvaluationOrder:
    readonly WarPivotGridEvaluationStage[] | undefined;


  declare filterIndicator: { enabled?: boolean; position?: 'bar' } | undefined;


  declare filterSummaryBar: { enabled?: boolean } | undefined;


  declare filterDescriptions: Readonly<Record<string, string>> | undefined;


  declare stateStorage: WarPivotGridStateStorage | undefined;


  declare stateStorageKey: string;


  declare requestDebounceMs: number;


  declare slicerContainer: HTMLElement | undefined;


  /** @internal */
  declare requestError: string | undefined;


  /** @internal */
  declare filterTick: number;

  constructor() {
    super();
    this.calculatedFields = [];
    this.calculatedItems = [];
    this.allowValueFieldConfig = false;
    this.headerSortEnabled = false;
    this.totalsMode = 'visible';
    this.allowMultipleFiltersPerField = false;
    this.stateStorageKey = 'war-pivot-grid:filters';
    this.requestDebounceMs = 150;
    this.filterTick = 0;
  }
}
