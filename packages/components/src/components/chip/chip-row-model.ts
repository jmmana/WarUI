import type { WarChipBinding } from './framework.js';

/** The row keys a flat-row adapter maps to chip model fields. */
export interface WarChipRowFields<TRow> {
  label: keyof TRow;
  value?: keyof TRow;
  count?: keyof TRow;
  selected?: keyof TRow;
  disabled?: keyof TRow;
}

/** Reads one typed row field, or undefined when the key is unset or the type differs. */
function getChipRowField(
  row: object,
  key: PropertyKey | undefined,
  type: 'string' | 'number' | 'boolean',
): string | number | boolean | undefined {
  if (key === undefined) return undefined;
  const field = (row as Record<PropertyKey, unknown>)[key];
  return typeof field === type ? (field as string) : undefined;
}

/** Builds the chip model from a flat row using the mapped field keys. */
export function parseChipRowModel<TRow extends object>(
  row: TRow,
  fields: WarChipRowFields<TRow>,
): WarChipBinding {
  const model: WarChipBinding = { data: row };
  const label = getChipRowField(row, fields.label, 'string');
  if (label !== undefined) model.label = label as string;
  const value = getChipRowField(row, fields.value, 'string');
  if (value !== undefined) model.value = value as string;
  const count = getChipRowField(row, fields.count, 'number');
  if (count !== undefined) model.count = count as number;
  const selected = getChipRowField(row, fields.selected, 'boolean');
  if (selected !== undefined) model.selected = selected as boolean;
  const disabled = getChipRowField(row, fields.disabled, 'boolean');
  if (disabled !== undefined) model.disabled = disabled as boolean;
  return model;
}

/** Folds a chip model back into a copy of the row; absent model fields keep their values. */
export function applyChipRowModel<TRow extends object>(
  model: WarChipBinding,
  previous: TRow,
  fields: WarChipRowFields<TRow>,
): TRow {
  const next: TRow = { ...previous };
  const pairs: [keyof TRow | undefined, unknown][] = [
    [fields.label, model.label],
    [fields.value, model.value],
    [fields.count, model.count],
    [fields.selected, model.selected],
    [fields.disabled, model.disabled],
  ];
  for (const [key, value] of pairs) {
    if (key !== undefined && value !== undefined) {
      next[key] = value as TRow[keyof TRow];
    }
  }
  return next;
}
