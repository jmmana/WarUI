/** What a screen reader adds about the value of a row. */
import { getMarkedRow } from './contains.js';
import { getState } from './grid-state.js';
import { getMarkKeys } from './row-marks.js';
import type { PropertyRow } from './property-rows.js';
import type { GridContext } from './features/grid.js';

/** "modified on 2 of 5 objects", when several objects are bound. */
const getObjectCount = (context: GridContext, row: PropertyRow): string[] =>
  row.modifiedOn
    ? [
        context.text('propertyGridOnObjects', {
          count: row.modifiedOn,
          total: getState(context.host).targets.length,
        }),
      ]
    : [];

/** The states of a row in words. */
export function getRowDescription(
  context: GridContext,
  row: PropertyRow,
): string {
  return [
    row.computed && row.locked && 'propertyGridComputed',
    row.pending && (row.busy ? 'propertyGridSaving' : 'propertyGridPending'),
    ...getMarkKeys(context.host, getMarkedRow(context, row)),
    row.mixed && 'propertyGridMixed',
  ]
    .flatMap((key) => (key ? [context.text(key)] : []))
    .concat(getObjectCount(context, row))
    .join(', ');
}
