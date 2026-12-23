/** Ids of the parts of a row that its editor points to. */
import type { PropertyRow } from './property-row.js';

const getId = (prefix: string, row: PropertyRow): string =>
  `${prefix}-${row.path.join('-').replace(/[\s\u0000]/g, '_')}`;

export const getErrorId = (row: PropertyRow): string => getId('error', row);
export const getLabelId = (row: PropertyRow): string => getId('label', row);
export const getReasonId = (row: PropertyRow): string => getId('reason', row);
