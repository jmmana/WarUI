/** The rows as plain descriptors: `getResolvedDescriptors` and its event. */
import { createRows } from './property-rows.js';
import { getState } from './grid-state.js';
import type { WarPropertyResolvedDescriptor } from './property-grid-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

const isCode = (value: unknown): boolean =>
  typeof value === 'function' || typeof value === 'symbol';

/** One entry per row that the values and descriptors give. */
export function getResolvedDescriptors(
  host: WarPropertyGrid,
  text: GridContext['text'] = (key) => key,
  locale = 'en',
): WarPropertyResolvedDescriptor[] {
  const state = getState(host);
  const rows = createRows({ host, state, text, locale, all: true });
  return rows.flatMap((row) => {
    // A function or a symbol has its row, and nothing to describe.
    if (row.kind !== 'property' || isCode(row.value)) return [];
    const { path, label, value, descriptor, locked } = row;
    const empty = !descriptor.type && (value === null || value === undefined);
    return [
      {
        key: path.join('.'),
        label,
        type: empty ? 'unknown' : row.type,
        ...(descriptor.category && { category: descriptor.category }),
        ...(locked && { readOnly: true }),
      },
    ];
  });
}

/** Emits `war-descriptors-resolved` when the list is another one. */
export function emitResolvedDescriptors(context: GridContext): void {
  const state = getState(context.host);
  const { host, text, locale } = context;
  const descriptors = getResolvedDescriptors(host, text, locale);
  const next = JSON.stringify(descriptors);
  if (state.reported === next) return;
  state.reported = next;
  queueMicrotask(() => context.emit('descriptors-resolved', { descriptors }));
}
