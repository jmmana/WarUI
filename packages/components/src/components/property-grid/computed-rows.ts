/** The rows of `computed`, after the rows of the object. */
import { getComputed } from './computed.js';
import { formatName } from './property-infer.js';
import { getRowId } from './grid-state.js';
import type { PropertyRow, RowOptions } from './property-row.js';

/** One read-only row for each computed property. */
export function createComputedRows(options: RowOptions): PropertyRow[] {
  const { host, state, text } = options;
  const [target] = state.targets;
  return (host.computed ?? []).map((entry) => {
    const { value, error } = getComputed(host, entry, target!);
    const path = [entry.key];
    const message =
      error &&
      text(
        error === 'circular' ? 'propertyGridCircular' : 'propertyGridReadError',
      );
    return {
      kind: 'property',
      id: getRowId(path),
      path,
      label: entry.label ?? formatName(entry.key),
      level: 1,
      descriptor: { category: entry.category },
      type: typeof value === 'object' && value !== null ? 'object' : 'text',
      value,
      mixed: false,
      readOnly: true,
      locked: true,
      computed: true,
      mode: host.bindingMode,
      expandable: false,
      expanded: false,
      circular: false,
      pending: false,
      busy: false,
      changed: false,
      recomputed: state.recomputed.has(entry.key),
      message,
    };
  });
}
