import type { WarPivotGridRecord, WarPivotGridField, WarPivotGridHierarchy, WarPivotGridInferOptions } from './pivot-schema.js';
import type { WarPivotGridDataSource, WarPivotGridPreserveState } from './pivot-grid-render-types.js';
import type { WarPivotGridValue, WarPivotGridMemberFilter, WarPivotGridBlankMember } from './pivot-engine.js';
import type { WarPivotGridWorkerOptions } from './pivot-sources.js';
import type { WarPivotGridFieldListOptions, WarPivotGridGroupingBarOptions, WarPivotGridLayoutPreset, WarPivotGridLayoutHistoryOptions, WarPivotGridLayoutPersistenceOptions, WarPivotGridMessages } from './pivot-layout-ui.js';
import { WarElement } from '../../base/war-element.js';
import type { PropertyDeclarations } from 'lit';

/** Holds the data, field, layout-preset and locale properties of the pivot grid. */
export class PivotGridDataProps extends WarElement {
  static override properties: PropertyDeclarations = {

    data: { attribute: false },
    dataSource: { attribute: false },
    fields: { attribute: false },
    hierarchies: { attribute: false },
    rows: { attribute: false },
    columns: { attribute: false },
    values: { attribute: false },
    filters: { attribute: false },
    inferTypes: { attribute: false },
    blankMember: { attribute: false },
    treatEmptyStringAsNull: {
      attribute: 'treat-empty-string-as-null',
      type: Boolean,
    },
    invalidValuePolicy: { attribute: 'invalid-value-policy' },
    recordKey: { attribute: 'record-key' },
    recalcStrategy: { attribute: 'recalc-strategy' },
    instrumentation: { attribute: false },
    sortLocale: { attribute: 'sort-locale' },
    worker: { attribute: false },
    preserveState: { attribute: false },
    defaultExpandDepth: { attribute: 'default-expand-depth', type: Number },
    filterFields: { attribute: false },
    fieldList: { attribute: false },
    groupingBar: { attribute: false },
    layoutPresets: { attribute: false },
    activePreset: { attribute: 'active-preset' },
    layoutHistory: { attribute: false },
    layoutPersistence: { attribute: false },
    messages: { attribute: false },
  };


  declare data: readonly WarPivotGridRecord[] | null | undefined;


  declare dataSource: WarPivotGridDataSource | undefined;


  declare fields: readonly WarPivotGridField[] | undefined;


  declare hierarchies: readonly WarPivotGridHierarchy[] | undefined;


  declare rows: readonly string[];


  declare columns: readonly string[];


  declare values: readonly WarPivotGridValue[];


  declare filters:
    Readonly<Record<string, WarPivotGridMemberFilter>> | undefined;


  declare inferTypes: boolean | WarPivotGridInferOptions | undefined;


  declare blankMember: WarPivotGridBlankMember | undefined;


  declare treatEmptyStringAsNull: boolean | undefined;


  declare invalidValuePolicy: 'null' | 'exclude' | 'keep' | undefined;


  declare recordKey: string | undefined;


  declare recalcStrategy: 'incremental' | 'full' | undefined;


  declare instrumentation: { enabled?: boolean } | undefined;


  declare sortLocale: string | undefined;


  declare worker: WarPivotGridWorkerOptions | undefined;


  declare preserveState: WarPivotGridPreserveState | undefined;


  declare defaultExpandDepth: number;


  declare filterFields: readonly string[] | undefined;


  declare fieldList: WarPivotGridFieldListOptions | undefined;


  declare groupingBar: WarPivotGridGroupingBarOptions | undefined;


  declare layoutPresets: readonly WarPivotGridLayoutPreset[] | undefined;


  declare activePreset: string | undefined;


  declare layoutHistory: WarPivotGridLayoutHistoryOptions | undefined;


  declare layoutPersistence: WarPivotGridLayoutPersistenceOptions | undefined;


  declare messages: WarPivotGridMessages | undefined;

  constructor() {
    super();
    this.rows = [];
    this.columns = [];
    this.values = [];
    this.defaultExpandDepth = -1;
  }
}
