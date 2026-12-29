/** Ids of the parts of a row that its editor points to. */
import type { WarPropertyGrid } from './war-property-grid.js';
import type { PropertyRow } from './property-row.js';

const getId = (prefix: string, row: PropertyRow): string =>
  `${prefix}-${row.path.join('-').replace(/[\s\u0000]/g, '_')}`;

/** Id of the message of a row. */
export const getErrorId = (row: PropertyRow): string => getId('error', row);

/** Id of the name of a row. */
export const getLabelId = (row: PropertyRow): string => getId('label', row);

/** Id of the reason why a row is read-only. */
export const getReasonId = (row: PropertyRow): string => getId('reason', row);

/** Id of what is said about the value of a row. */
export const getStateId = (row: PropertyRow): string => getId('state', row);

/** Id of the old value of a row. */
export const getDiffId = (row: PropertyRow): string => getId('diff', row);

/** Id of the description of a row. */
export const getDescriptionId = (row: PropertyRow): string =>
  getId('about', row);

/** True when the editor of a row is described by its description. */
export const isDescribed = (host: WarPropertyGrid, row: PropertyRow): boolean =>
  !!row.descriptor.description && host.a11y?.describeEditors !== false;
