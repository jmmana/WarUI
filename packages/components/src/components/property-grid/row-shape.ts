/** The type of a row, whether it opens and whether it closes a cycle. */
import { isEditableObject, resolveKey } from './object-path.js';
import { isOpaque, resolveType } from './property-infer.js';
import { getRowId, getState } from './grid-state.js';
import type { WarPropertyDescriptor } from './property-grid-types.js';
import type { Parent } from './property-row.js';
import type { WarPropertyGrid } from './war-property-grid.js';

/** The type a row is drawn as. */
export const getRowType = (
  host: WarPropertyGrid,
  descriptor: WarPropertyDescriptor,
  value: unknown,
): string => {
  if (value instanceof Map && host.collections?.map !== false) return 'map';
  if (value instanceof Set && host.collections?.set !== false) return 'set';
  return isOpaque(value) ? 'opaque' : resolveType(descriptor, value);
};

/** Whether a row opens, and whether it points back to an object above it. */
export function getShape(
  host: WarPropertyGrid,
  parent: Parent,
  path: readonly string[],
  type: string,
  values: readonly unknown[],
) {
  const [value] = values;
  const link = parent.ancestors.get(value);
  // `expandLimit` follows cycles down to `maxDepth`.
  const circular = link !== undefined && host.cycles !== 'expandLimit';
  const single = values.length === 1;
  const expandable =
    !circular &&
    path.length < (host.maxDepth ?? 100) &&
    ((type === 'object' && values.every(isEditableObject)) ||
      (type === 'array' && single && Array.isArray(value)) ||
      ((type === 'map' || type === 'set') && single));
  if (circular) applyCycle(host, path, link);
  return { circular, expandable, link };
}

/** Reports each cycle once. */
function applyCycle(
  host: WarPropertyGrid,
  path: readonly string[],
  link: readonly string[],
): void {
  const state = getState(host);
  const id = `cycle ${getRowId(path)}`;
  if (state.warned.has(id)) return;
  state.warned.add(id);
  queueMicrotask(() =>
    host.onCycleDetected?.({ path, ref: link.map(resolveKey) as string[] }),
  );
}
