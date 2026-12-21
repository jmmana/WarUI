import { devWarn } from '../../base/dev-warn.js';
import type { WarPivotGridValue } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridPivotConfig, WarPivotGridValueFieldChange } from './pivot-grid-render-types.js';
import type { WarPivotGridValuesPlacement } from './pivot-grid-state-types.js';

/** Executes closeValueFieldDialog for WarPivotGrid. */
export function closeValueFieldDialog(host: PivotGridHost): void {
  const opener = host.dialog?.opener;
  host.dialog = undefined;
  void host.updateComplete.then(() =>
    (opener as HTMLElement | null)?.focus?.(),
  );
}

/** Executes valueIds for WarPivotGrid. */
export function handleValueIds(host: PivotGridHost): string[] {
  const ids = new Set<string>();
  return host.values.map((v) => {
    const base = v.id ?? v.field;
    let id = base;
    for (let n = 2; ids.has(id); n += 1) id = `${base}#${n}`;
    ids.add(id);
    return id;
  });
}

/** Executes getValueField for WarPivotGrid. */
export function getValueField(host: PivotGridHost, id: string): WarPivotGridValue | undefined {
  return host.values[host.valueIds().indexOf(id)];
}

/** Executes setValueField for WarPivotGrid. */
export function setValueField(host: PivotGridHost, id: string, patch: Partial<WarPivotGridValue>): boolean {
  const at = host.valueIds().indexOf(id);
  const old = host.values[at];
  if (!old) return false;
  if (
    patch.aggregate &&
    host.allowedAggregates &&
    !host.allowedAggregates.includes(patch.aggregate)
  )
    return false;
  const next: WarPivotGridValue = { ...old, ...patch };
  const agg = next.aggregate ?? 'sum';
  const additive = ['sum', 'count', 'countRows', 'countNonEmpty'].includes(
    agg,
  );
  if (next.showValuesAs?.mode === 'index' && !additive) {
    next.showValuesAs = { ...next.showValuesAs, mode: 'none' };
    host.emit('value-field-notice', {
      id,
      message: 'Index needs an additive aggregate; show values as was reset',
    });
  }
  const ok = host.emit(
    'value-field-changing',
    {
      id,
      oldConfig: old,
      newConfig: next,
    } satisfies WarPivotGridValueFieldChange,
    { cancelable: true },
  );
  if (!ok) return false;
  host.values = host.values.map((v, i) => (i === at ? next : v));
  if (
    (old.showValuesAs?.mode ?? 'none') !== (next.showValuesAs?.mode ?? 'none')
  )
    host.emit('show-values-as-change', {
      id,
      oldMode: old.showValuesAs?.mode ?? 'none',
      newMode: next.showValuesAs?.mode ?? 'none',
    });
  host.emit('value-field-changed', { id, oldConfig: old, newConfig: next });
  return true;
}

/** Executes setValuesPlacement for WarPivotGrid. */
export function setValuesPlacement(host: PivotGridHost, placement: WarPivotGridValuesPlacement, position?: number,): void {
  const old = host.valuesPlacement;
  host.valuesPlacement = placement;
  host.valuesPosition = position;
  host.emit('values-placement-change', {
    placement,
    oldPlacement: old,
    position: host.clampPosition(),
  });
}

/** Executes clampPosition for WarPivotGrid. */
export function handleClampPosition(host: PivotGridHost): number | undefined {
  const p = host.valuesPosition;
  if (p === undefined) return undefined;
  const max = host.valuesPlacement === 'rows' ? 0 : host.columns.length;
  const c = Math.min(Math.max(0, p), max);
  if (c !== p)
    devWarn(
      'war-pivot-grid',
      `valuesPosition ${p} was clamped to ${c}`,
      true,
    );
  return c;
}

/** Executes getPivotConfig for WarPivotGrid. */
export function getPivotConfig(host: PivotGridHost): WarPivotGridPivotConfig {
  return {
    version: 1,
    rows: [...host.rows],
    columns: [...host.columns],
    values: host.values.map((v) => ({ ...v })),
    valuesPlacement: host.valuesPlacement,
    valuesPosition: host.valuesPosition,
    calculatedFields: [...host.calculatedFields],
    calculatedItems: [...host.calculatedItems],
  };
}

/** Executes setPivotConfig for WarPivotGrid. */
export function setPivotConfig(host: PivotGridHost, config: WarPivotGridPivotConfig): void {
  host.rows = [...config.rows];
  host.columns = [...config.columns];
  host.values = config.values.map((v) => ({ ...v }));
  host.valuesPlacement = config.valuesPlacement;
  host.valuesPosition = config.valuesPosition;
  host.calculatedFields = [...config.calculatedFields];
  host.calculatedItems = [...config.calculatedItems];
}

/** Executes openValueFieldDialog for WarPivotGrid. */
export function openValueFieldDialog(host: PivotGridHost, id: string, opener?: Element | null): void {
  if (!host.getValueField(id)) return;
  host.dialog = {
    id,
    draft: {},
    opener: opener ?? host.activeInside(),
  };
  host.dialogFocus = true;
}

/** Executes openValueFieldSettings for WarPivotGrid. */
export function openValueFieldSettings(host: PivotGridHost, id: string): void {
  host.layoutController.openValueSettings(id);
}
