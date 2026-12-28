/** An old or new value as the diff and the summary of changes write it. */
import { getPathDescriptor } from './host-descriptors.js';
import { formatShown, isSecret } from './history-value.js';
import { formatScalar } from './property-infer.js';
import type { GridContext } from './features/grid.js';

/** What stands for a password: it is never written. */
const MASK = '••••';

/** A container by its size: what is inside may be secret. */
function formatContainer(context: GridContext, value: object): string {
  if (value instanceof Map || value instanceof Set)
    return context.text('propertyGridItems', { count: value.size });
  if (Array.isArray(value))
    return context.text('propertyGridItems', { count: value.length });
  return context.text('propertyGridFields', {
    count: Object.keys(value).length,
  });
}

/** `diffFormatter`, else the text its row would show. */
export function formatChange(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): string {
  const { host } = context;
  if (isSecret(host, path)) return MASK;
  const descriptor = getPathDescriptor(host, path);
  try {
    const info = { path: path.join('.'), descriptor };
    if (host.diffFormatter) return host.diffFormatter(value, info);
    if (value === null || value === undefined)
      return context.text('propertyGridNone');
    const shown = formatShown(context, path, value);
    if (shown) return shown;
  } catch {
    // A formatter of the page failed: the plain text is still right.
  }
  return typeof value === 'object' && value !== null
    ? formatContainer(context, value)
    : formatScalar(value);
}
