/**
 * The rules of a row run against each selected object, and what is told about
 * the ones that fail.
 */
import { getPathDescriptor } from './host-descriptors.js';
import { getRowId, getState } from './grid-state.js';
import { getPath } from './object-path.js';
import { formatName } from './property-infer.js';
import { getValueMessage, type Translate } from './property-validation.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import type { GridContext } from './features/grid.js';

export interface WarPropertyObjectError {
  /** Where the object is among the selected ones. */
  readonly index: number;
  readonly name: string;
  readonly message: string;
}

/** What is needed to run a rule and word it. */
type Teller = Pick<GridContext, 'host' | 'text'>;

const failures = new WeakMap<
  WarPropertyGrid,
  Map<string, readonly WarPropertyObjectError[]>
>();

/** The objects whose value of this path broke a rule, when several are edited. */
export const getFailures = (
  host: WarPropertyGrid,
  path: readonly string[],
): readonly WarPropertyObjectError[] =>
  // Those of a refused value stay with its draft, whatever the objects hold.
  getState(host).drafts.get(getRowId(path))?.failures ??
  failures.get(host)?.get(path.join('.')) ??
  [];

/** What an object is called in the list of the failing ones. */
function formatObjectName(object: object, index: number, text: Translate) {
  const { name } = object as { name?: unknown };
  return typeof name === 'string' && name
    ? name
    : text('propertyGridObject', { number: index + 1 });
}

/** The failures of one value per object; the values may differ. */
export function getObjectErrors(
  context: Teller,
  path: readonly string[],
  values: readonly unknown[],
): WarPropertyObjectError[] {
  const { host, text } = context;
  return getState(host).targets.flatMap((target, index) => {
    const parent = getPath(target, path.slice(0, -1));
    // A rule an object does not have is not run on it.
    if (typeof parent !== 'object' || parent === null) return [];
    const descriptor = getPathDescriptor(host, path, index);
    const message = getValueMessage(
      values[index],
      descriptor,
      target,
      text,
      descriptor.label ?? formatName(path.at(-1)!),
    );
    const name = formatObjectName(target, index, text);
    return message ? [{ index, name, message }] : [];
  });
}

/** One message for the row: how many of the objects fail, and why. */
export function formatFailures(
  context: Teller,
  path: readonly string[],
  errors: readonly WarPropertyObjectError[],
  refused = false,
): string {
  const { host, text } = context;
  let map = failures.get(host);
  if (!map)
    failures.set(
      host,
      (map = new Map<string, readonly WarPropertyObjectError[]>()),
    );
  map.set(path.join('.'), errors);
  const total = getState(host).targets.length;
  // A refused write is always explained.
  const hidden =
    !refused &&
    host.multiObjectAggregation === 'all-fail' &&
    errors.length < total;
  if (!errors.length || hidden) return '';
  return text('propertyGridObjects', {
    count: errors.length,
    total,
    message: errors[0]!.message,
  });
}

/** Every failing property of every selected object. */
export function getObjectReport(
  context: Teller,
  paths: readonly (readonly string[])[],
): { index: number; errors: Record<string, string> }[] {
  const { targets } = getState(context.host);
  const report = targets.map((_, index) => {
    const errors: Record<string, string> = {};
    return { index, errors };
  });
  for (const path of paths) {
    const values = targets.map((target) => getPath(target, path));
    for (const { index, message } of getObjectErrors(context, path, values))
      report[index]!.errors[path.join('.')] = message;
  }
  return report;
}
