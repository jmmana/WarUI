/** How a row shows that it is away from its default or from its original. */
import type { PropertyRow } from './property-rows.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The classes of the label. */
export function getLabelClass(host: WarPropertyGrid, row: PropertyRow): string {
  const names = ['label'];
  // With the option set, bold follows it and not the changed rows.
  if (host.highlightNonDefault !== undefined) names.push('war-pg-highlight');
  if (host.highlightNonDefault && row.nonDefault)
    names.push('war-pg-nondefault');
  if (host.trackDirty !== false && row.dirty) names.push('war-pg-dirty');
  return names.join(' ');
}

/** The message keys a screen reader hears about the changes of a row. */
export function getMarkKeys(host: WarPropertyGrid, row: PropertyRow): string[] {
  if (row.pending) return [];
  const keys = [];
  if (host.highlightNonDefault && row.nonDefault)
    keys.push('propertyGridNonDefault');
  if (host.trackDirty !== false && row.dirty) keys.push('propertyGridDirty');
  if (!keys.length && row.changed) keys.push('propertyGridModified');
  return keys;
}
