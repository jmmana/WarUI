/** An old or new value as the diff and the summary of changes write it. */
import { devWarn, isDevMode } from '../../base/dev-warn.js';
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

const warned = new WeakSet<object>();

/** Says once that a formatter of the page failed. */
export function emitFormatterWarning(
  host: GridContext['host'],
  [name, format]: readonly [string, object],
  error: unknown,
): void {
  if (warned.has(format) || !isDevMode()) return;
  warned.add(format);
  devWarn(host.localName, `${name} failed: ${String(error)}`);
}

/** True when a password sits somewhere inside the value. */
export function hasSecretInside(
  context: GridContext,
  path: readonly string[],
  value: unknown,
  seen = new Set<object>(),
): boolean {
  if (typeof value !== 'object' || value === null || seen.has(value))
    return false;
  seen.add(value);
  const entries: [unknown, unknown][] =
    value instanceof Map
      ? [...(value as Map<unknown, unknown>)]
      : value instanceof Set
        ? [...(value as Set<unknown>)].map((one, i) => [i, one])
        : Object.entries(value);
  return entries.some(([key, one]) => {
    const at = [...path, String(key)];
    return (
      isSecret(context.host, at) || hasSecretInside(context, at, one, seen)
    );
  });
}

/** What `diffFormatter` answered; nothing when it must not or cannot. */
function formatOwn(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): string | undefined {
  const { host } = context;
  const format = host.diffFormatter;
  // A container with something secret inside is never handed to the page.
  if (!format || hasSecretInside(context, path, value)) return undefined;
  const descriptor = getPathDescriptor(host, path);
  try {
    const made: unknown = format(value, { path: path.join('.'), descriptor });
    return typeof made === 'string' ? made : undefined;
  } catch (error) {
    emitFormatterWarning(host, ['diffFormatter', format], error);
    return undefined;
  }
}

/** `diffFormatter`, else the text its row would show. */
export function formatChange(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): string {
  if (isSecret(context.host, path)) return MASK;
  const own = formatOwn(context, path, value);
  if (own !== undefined) return own;
  if (value === null || value === undefined)
    return context.text('propertyGridNone');
  try {
    const shown = formatShown(context, path, value);
    if (shown) return shown;
  } catch {
    // A converter of the page failed: the plain text is still right.
  }
  return typeof value === 'object' && value !== null
    ? formatContainer(context, value)
    : formatScalar(value);
}
