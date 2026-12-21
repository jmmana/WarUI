import type { WarPivotGridShowValuesAs } from './pivot-show-as-types.js';

/** Modes that need a base field, with their config errors. */
export function validateShowAs(
  config: WarPivotGridShowValuesAs,
  rowFields: readonly string[],
  colFields: readonly string[],
  rowLevels: readonly string[] = rowFields,
  colLevels: readonly string[] = colFields,
): string | undefined {
  const needs = [
    'differenceFrom',
    'percentDifferenceFrom',
    'runningTotal',
    'percentRunningTotal',
    'rankAscending',
    'rankDescending',
  ].includes(config.mode);
  if (needs && !config.baseField)
    return `showValuesAs "${config.mode}" needs a baseField`;
  if (
    config.baseField &&
    (needs ||
      config.mode === 'percentOfParentRowTotal' ||
      config.mode === 'percentOfParentColumnTotal' ||
      config.mode === 'percentOfParentTotal') &&
    !rowLevels.includes(config.baseField) &&
    !colLevels.includes(config.baseField)
  )
    return `baseField "${config.baseField}" is not on an axis`;
  return undefined;
}
