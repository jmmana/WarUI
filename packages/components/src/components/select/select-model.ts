import { devWarn } from '../../base/dev-warn.js';

/** Property name (dot paths allowed) or function that reads a field of an option. */
export type WarSelectAccessor =
  string | ((option: unknown, index: number) => unknown);

/** One normalised option. */
export interface Item {
  option: unknown;
  value: unknown;
  label: string;
  key: unknown;
  disabled: boolean;
  group: string;
  /** Id of a command row, which is run instead of chosen. */
  action?: string;
  /** Why the option is disabled. */
  reason?: string;
  /** Group the option had before it was moved to a section. */
  section?: string;
}

export interface Mapping {
  optionValue: WarSelectAccessor | undefined;
  optionLabel: WarSelectAccessor;
  optionKey: WarSelectAccessor | undefined;
  optionDisabled: WarSelectAccessor;
  groupBy: WarSelectAccessor;
}

/** Display text of a label or value supplied by the application. */
export const str = (value: unknown): string => String(value);

export function read(
  option: unknown,
  accessor: WarSelectAccessor,
  index: number,
): unknown {
  if (typeof accessor === 'function') return accessor(option, index);
  return accessor
    .split('.')
    .reduce<unknown>(
      (value, key) => (value as Record<string, unknown> | undefined)?.[key],
      option,
    );
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export const same = (a: unknown, b: unknown): boolean =>
  a === b || Object.is(a, b);

/** Flattens strings, objects and `{ label, options }` groups into items. @exception default-path */
export function collectItems(
  options: readonly unknown[],
  map: Mapping,
): Item[] {
  const flat: { option: unknown; group: string; disabled: boolean; }[] = getFlatOptions(options, map);
  const seen = new Set<unknown>();
  const items = flat.map(({ option, group, disabled }, index): Item => {
    let value: unknown = option;
    let label: unknown = option;
    let key: unknown = option;
    let off = disabled;
    if (isRecord(option)) {
      if (map.optionValue !== undefined)
        value = read(option, map.optionValue, index);
      else if ('value' in option) value = option.value;
      label = read(option, map.optionLabel, index);
      if (label === undefined)
        devWarn('war-select', `option ${index} has no label.`);
      key = map.optionKey ? read(option, map.optionKey, index) : value;
      off ||= Boolean(read(option, map.optionDisabled, index));
    }
    if (seen.has(key))
      devWarn('war-select', `duplicate option key "${str(key)}".`);
    seen.add(key);
    return {
      option,
      value,
      label: str(label ?? ''),
      key,
      disabled: off,
      group,
    };
  });
  // Keep each group together, in order of first appearance.
  const order = [...new Set(items.map((item) => item.group))];
  return order.flatMap((group) => items.filter((i) => i.group === group));
}

/** Flattens groups and plain options into rows with their group name. @exception default-path */
function getFlatOptions(options: readonly unknown[], map: Mapping) {
  const flat: { option: unknown; group: string; disabled: boolean; }[] = [];
  for (const [index, entry] of options.entries()) {
    if (isRecord(entry) && Array.isArray(entry.options)) {
      for (const option of entry.options as unknown[])
        flat.push({
          option,
          group: str(entry.label ?? ''),
          disabled: Boolean(entry.disabled),
        });
    } else {
      const group = isRecord(entry) ? read(entry, map.groupBy, index) : '';
      flat.push({
        option: entry,
        group: typeof group === 'string' ? group : '',
        disabled: false,
      });
    }
  }
  return flat;
}
