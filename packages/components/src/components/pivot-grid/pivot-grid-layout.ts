import type { PivotAxisNode, PivotEngineConfig, WarPivotGridLayout, WarPivotGridMemberFilter } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { FieldDef } from './pivot-grid-state-read.js';
import { emptyLayout } from './pivot-layout.js';
import type { WarPivotGridArea, WarPivotGridLayoutResult, WarPivotGridLayoutSource, WarPivotGridLayoutState } from './pivot-layout.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes config for WarPivotGrid. */
export function handleConfig(host: PivotGridHost): PivotEngineConfig {
  const c: Record<string, unknown> = {};
  for (const k of ENGINE_KEYS) {
    const v = (host as unknown as Record<string, unknown>)[k];
    if (v !== undefined) c[k] = v;
  }
  const compiled = host.compiledCalc();
  if (compiled.fields.length)
    c['fields'] = [...(host.fields ?? []), ...compiled.fields];
  return c;
}

/** Executes currentLayout for WarPivotGrid. */
export function handleCurrentLayout(host: PivotGridHost): WarPivotGridLayout {
  const filters: Record<string, WarPivotGridMemberFilter> = {
    ...host.filters,
  };
  for (const [field, f] of host.fieldFilters)
    filters[field] =
      f.type === 'include' ? { include: f.values } : { exclude: f.values };
  const measures = host.compiledCalc().measures;
  const values = host.values.map((v) => {
    const e = measures.get(v.field);
    return e ? { ...v, expression: e } : v;
  });
  const recordFilter = host.serverMode()
    ? undefined
    : host.filterModel.predicate();
  return {
    rows: host.rows,
    columns: host.columns,
    values,
    ...(recordFilter ? { recordFilter } : {}),
    ...(Object.keys(filters).length && !host.serverMode() ? { filters } : {}),
    ...(host.nullHandling ? { nullHandling: host.nullHandling } : {}),
    ...(host.numericMode ? { numericMode: host.numericMode } : {}),
    ...(host.decimalScale === undefined
      ? {}
      : { decimalScale: host.decimalScale }),
    ...(host.calculatedItems.length
      ? { calculatedItems: host.calculatedItems }
      : {}),
    ...(host.expressionLimits
      ? { expressionLimits: host.expressionLimits }
      : {}),
  };
}

/** Executes defs for WarPivotGrid. */
export function handleDefs(host: PivotGridHost): NonNullable<WarPivotGrid['defsCache']> {
  const version = host.engine?.schemaVersion ?? 0;
  const c = host.defsCache;
  if (
    c &&
    c.fields === host.fields &&
    c.engine === host.engine &&
    c.version === version
  )
    return c;
  const defs = new Map((host.fields ?? []).map((f) => [f.name, f]));
  const schema = host.engine?.getInferredSchema() ?? {};
  const names = [...new Set([...Object.keys(schema), ...defs.keys()])];
  const list = names.map((name): FieldDef => {
    const d = defs.get(name);
    return {
      name,
      ...(d?.caption ? { caption: d.caption } : {}),
      ...(d?.displayFolder ? { displayFolder: d.displayFolder } : {}),
      ...(d?.allowedAreas ? { allowedAreas: d.allowedAreas } : {}),
      ...(d?.allowRemove === undefined ? {} : { allowRemove: d.allowRemove }),
      ...(schema[name] ? { dataType: schema[name].type } : {}),
      visible: d?.visible !== false,
    };
  });
  return (host.defsCache = {
    fields: host.fields,
    engine: host.engine,
    version,
    list,
    map: new Map(list.map((f) => [f.name, f])),
  });
}

/** Computes fieldDefs for WarPivotGrid. */
export function getFieldDefs(host: PivotGridHost): FieldDef[] {
  return host.defs().list;
}

/** Computes fieldDefMap for WarPivotGrid. */
export function getFieldDefMap(host: PivotGridHost): Map<string, FieldDef> {
  return host.defs().map;
}

/** Executes pushLayout for WarPivotGrid. */
export function handlePushLayout(host: PivotGridHost, layout: WarPivotGridLayoutState): void {
  host.rows = [...layout.rows];
  host.columns = [...layout.columns];
  host.filterFields = [...layout.filters];
  const old = [...host.values];
  host.values = layout.values.map((v) => {
    const at = old.findIndex((p) => p.field === v.field);
    const prev = at >= 0 ? old.splice(at, 1)[0] : undefined;
    return {
      ...(prev ?? {}),
      field: v.field,
      ...(v.summaryType ? { aggregate: v.summaryType } : {}),
      ...(v.caption ? { caption: v.caption } : {}),
    };
  });
  host.requestUpdate();
}

/** Executes layoutFromProps for WarPivotGrid. */
export function handleLayoutFromProps(host: PivotGridHost): WarPivotGridLayoutState {
  const ids = new Set<string>();
  return {
    ...emptyLayout(),
    rows: [...host.rows],
    columns: [...host.columns],
    filters: [...(host.filterFields ?? [])],
    values: host.values.map((v) => {
      let id = v.field;
      for (let n = 2; ids.has(id); n += 1) id = `${v.field}#${n}`;
      ids.add(id);
      return {
        id,
        field: v.field,
        ...(v.aggregate ? { summaryType: v.aggregate } : {}),
        ...(v.caption ? { caption: v.caption } : {}),
      };
    }),
  };
}

/** Executes syncModel for WarPivotGrid. */
export function syncModel(host: PivotGridHost): void {
  const next = host.layoutFromProps();
  const project = (l: WarPivotGridLayoutState) =>
    JSON.stringify([
      l.rows,
      l.columns,
      l.filters,
      l.values.map((v) => [
        v.field,
        v.summaryType ?? null,
        v.caption ?? null,
      ]),
    ]);
  if (project(next) !== project(host.layoutController.model.applied))
    host.layoutController.model.seed(next);
}

/** Executes toggleViewMode for WarPivotGrid. */
export function toggleViewMode(host: PivotGridHost): void {
  const previous = host.viewMode;
  host.viewMode = previous === 'pivot' ? 'flat' : 'pivot';
  host.emit('view-mode-change', { previous, current: host.viewMode });
}

/** Executes viewOptions for WarPivotGrid. */
export function handleViewOptions(host: PivotGridHost) {
  return {
    form: host.layoutForm,
    rowFields: host.rows,
    fieldOptions: host.fieldOptions ?? {},
    subtotals: host.rowSubtotals,
    grandTotal: host.rows.length ? host.rowGrandTotal : ('bottom' as const),
    repeatLabels: host.repeatItemLabels,
    mergeCells:
      host.mergeRepeatedHeaderCells &&
      !host.repeatItemLabels &&
      !host.rowVirtualization,
    subtotalLabel: host.subtotalLabelFormat,
    grandLabel: host.grandTotalLabel,
    isExpanded: (p: readonly string[]) => host.isExpanded('rows', p),
    isEmpty: host.suppressEmptyRows
      ? (n: PivotAxisNode) => host.emptyAt(n.path, [])
      : undefined,
  };
}

export const ENGINE_KEYS = [
  'locale',
  'aggregationCache',
  'fields',
  'hierarchies',
  'inferTypes',
  'blankMember',
  'treatEmptyStringAsNull',
  'invalidValuePolicy',
  'recordKey',
  'recalcStrategy',
  'instrumentation',
  'sortLocale',
] as const;

/** Executes reorderField for WarPivotGrid. */
export function handleReorderField(host: PivotGridHost, id: string, index: number): boolean {
  const info = host.layoutController.model.fieldInfo(id);
  if (!info?.area) return false;
  return host.moveField(id, info.area, index);
}

/** Executes showFieldList for WarPivotGrid. */
export function handleShowFieldList(host: PivotGridHost): void {
  host.layoutController.show();
}

/** Executes hideFieldList for WarPivotGrid. */
export function handleHideFieldList(host: PivotGridHost): void {
  host.layoutController.hide();
}

/** Executes getLayout for WarPivotGrid. */
export function getLayout(host: PivotGridHost): WarPivotGridLayoutState {
  return host.layoutController.model.getLayout();
}

/** Executes setLayout for WarPivotGrid. */
export function setLayout(host: PivotGridHost, layout: Partial<WarPivotGridLayoutState>, options: { source?: WarPivotGridLayoutSource; strict?: boolean } = {},): WarPivotGridLayoutResult {
  return host.layoutController.model.setLayout(layout, options);
}

/** Executes moveField for WarPivotGrid. */
export function handleMoveField(host: PivotGridHost, id: string, area: WarPivotGridArea, index?: number): boolean {
  return host.layoutController.moveField(id, area, index, 'api');
}

/** Executes removeField for WarPivotGrid. */
export function handleRemoveField(host: PivotGridHost, id: string): WarPivotGridLayoutResult {
  return host.layoutController.model.removeField(id);
}

/** Executes addField for WarPivotGrid. */
export function handleAddField(host: PivotGridHost, config: { field: string; summaryType?: string; caption?: string }, area: WarPivotGridArea, index?: number,): WarPivotGridLayoutResult {
  return host.layoutController.model.addField(config, area, index);
}

/** Executes applyPreset for WarPivotGrid. */
export function applyPreset(host: PivotGridHost, name: string, options: { strict?: boolean } = {},): WarPivotGridLayoutResult {
  const res = host.layoutController.applyPreset(name, options);
  if (res.ok) host.activePreset = name;
  return res;
}

/** Executes describeLayout for WarPivotGrid. */
export function formatDescribeLayout(host: PivotGridHost): string {
  return host.layoutController.describeLayout();
}

/** Executes resetCaption for WarPivotGrid. */
export function handleResetCaption(host: PivotGridHost, field: string): void {
  host.layoutController.resetCaption(field);
}

/** Executes setFieldCaption for WarPivotGrid. */
export function setFieldCaption(host: PivotGridHost, field: string, caption: string): boolean {
  return host.layoutController.setCaption(field, caption);
}

/** Executes clearPersistedLayout for WarPivotGrid. */
export function handleClearPersistedLayout(host: PivotGridHost): Promise<void> {
  return host.layoutController.clearPersisted();
}
