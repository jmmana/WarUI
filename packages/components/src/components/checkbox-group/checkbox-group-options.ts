import type {
  WarCheckboxGroupFields,
  WarCheckboxGroupOption,
} from './checkbox-group-types.js';

export const DEFAULT_FIELDS: Required<WarCheckboxGroupFields> = {
  value: 'value',
  label: 'label',
  description: 'description',
  disabled: 'disabled',
  hidden: 'hidden',
  group: 'group',
  icon: 'icon',
  image: 'image',
  tags: 'tags',
  metadata: 'metadata',
  children: 'children',
};

/** Returns an http(s) or relative image address, or undefined for anything else. */
export function resolveSafeImageSource(value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const source = value.trim();
  if (/^(?:https?:|\/|\.\/|\.\.\/)/i.test(source)) return source;
  return undefined;
}

/** Turns an option value into the text used in the form and the markup. */
export function formatOptionValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  return value === null || value === undefined ? '' : 'Option';
}

/** Drops entries that are not options or repeat an earlier value. */
export function getUniqueOptions(
  options: readonly WarCheckboxGroupOption[],
): WarCheckboxGroupOption[] {
  const seen = new Set<unknown>();
  return options.filter((option) => {
    if (
      !option ||
      typeof option !== 'object' ||
      option.value === undefined ||
      seen.has(option.value)
    )
      return false;
    seen.add(option.value);
    return true;
  });
}

/** Normalizes one raw option row into a checkbox option using the field map. */
export function normalizeOptionRow(
  raw: unknown,
  fields: Required<WarCheckboxGroupFields>,
): WarCheckboxGroupOption {
  if (raw === null || typeof raw !== 'object') {
    return { value: raw, label: formatOptionValue(raw) };
  }
  const row = raw as Record<string, unknown>;
  const children = row[fields.children];
  const labelValue = row[fields.label];
  return {
    ...row,
    value: row[fields.value],
    label:
      typeof labelValue === 'string' || typeof labelValue === 'number'
        ? String(labelValue)
        : '',
    description:
      typeof row[fields.description] === 'string'
        ? (row[fields.description] as string)
        : undefined,
    disabled: Boolean(row[fields.disabled]),
    hidden: Boolean(row[fields.hidden]),
    group:
      typeof row[fields.group] === 'string'
        ? (row[fields.group] as string)
        : undefined,
    icon:
      typeof row[fields.icon] === 'string'
        ? (row[fields.icon] as string)
        : undefined,
    image:
      typeof row[fields.image] === 'string'
        ? (row[fields.image] as string)
        : undefined,
    tags: Array.isArray(row[fields.tags])
      ? (row[fields.tags] as string[])
      : undefined,
    metadata:
      row[fields.metadata] && typeof row[fields.metadata] === 'object'
        ? (row[fields.metadata] as Record<string, unknown>)
        : undefined,
    children: Array.isArray(children) ? children : undefined,
  };
}
