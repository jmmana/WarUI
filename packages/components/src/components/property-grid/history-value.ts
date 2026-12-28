/** A value as `undo`, `redo` and `goTo` say it: as its row shows it. */
import { getChoices } from './constraints.js';
import type { Edit } from './grid-state.js';
import { getPathDescriptor } from './host-descriptors.js';
import { isEqual } from './object-path.js';
import { formatScalar } from './property-infer.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyGrid } from './war-property-grid.js';

const MAX_LENGTH = 40;

/** True for a password, `writeOnly` in a schema, and all that is inside. */
export const isSecret = (
  host: WarPropertyGrid,
  path: readonly string[],
): boolean =>
  path.some(
    (_, i) =>
      getPathDescriptor(host, path.slice(0, i + 1)).editor === 'password',
  );

/** A date, or the `YYYY-MM-DD` of a date editor, in words. */
function formatDate(value: unknown, locale: string): string {
  const day = /^(\d{4})-(\d\d)-(\d\d)$/.exec(formatScalar(value));
  const date =
    value instanceof Date
      ? value
      : day && new Date(+day[1]!, +day[2]! - 1, +day[3]!);
  if (!date || Number.isNaN(date.getTime())) return formatScalar(value);
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(date);
}

/** The text of the row; nothing for one that shows no text. */
export function formatShown(
  context: GridContext,
  path: readonly string[],
  value: unknown,
): string {
  const descriptor = getPathDescriptor(context.host, path);
  const { converter, editor, type, optionsProvider } = descriptor;
  if (converter) return converter.format(value, context);
  const choice = getChoices(descriptor).find((c) => Object.is(c.value, value));
  if (choice) return choice.label;
  // Loaded options have labels that are not at hand; a checkbox has none.
  if (optionsProvider || typeof value === 'boolean') return '';
  if (value instanceof RegExp) return String(value);
  if (value instanceof Date || editor === 'date' || type === 'date')
    return formatDate(value, context.locale);
  if (typeof value === 'number')
    return value.toLocaleString(context.locale, {
      useGrouping: false,
      maximumFractionDigits: 20,
    });
  return typeof value === 'object' ? '' : formatScalar(value);
}

/** A short form of what an edit wrote; nothing when it must not be said. */
export function formatValue(context: GridContext, edit: Edit): string {
  const { path, after, secret } = edit;
  const [value] = after;
  if (secret || isSecret(context.host, path)) return '';
  if (value === null || value === undefined) return '';
  if (!after.every((one) => isEqual(one, value))) return '';
  let text = '';
  try {
    text = formatShown(context, path, value);
  } catch {
    return '';
  }
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}
