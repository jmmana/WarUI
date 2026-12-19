import type {
  WarTextAreaVariant,
  WarTextAreaSize,
} from './text-area-presentation-helpers.js';

// ---------------------------------------------------------------------------
// F09 — Data Adapters & Model Binding
// ---------------------------------------------------------------------------

/** Normalized model bound to a `WarTextArea`, independent of host data shape. */
export interface WarTextAreaBinding<TMeta = unknown> {
  value?: string;
  defaultValue?: string;
  name?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  error?: string;
  hint?: string;
  success?: string;
  warn?: string;
  maxLength?: number;
  rows?: number;
  variant?: WarTextAreaVariant;
  size?: WarTextAreaSize;
  locale?: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  data?: TMeta;
}

/** Converts an arbitrary host data shape to `WarTextAreaBinding` and back. */
export interface WarTextAreaAdapter<TData, TMeta = unknown> {
  toModel(data: TData): WarTextAreaBinding<TMeta>;
  fromModel(model: WarTextAreaBinding<TMeta>, previous: TData): TData;
}

/** Adapts a nullable or optional string value cleanly. */
export function createTextAreaStringAdapter(): WarTextAreaAdapter<
  string | null | undefined
> {
  return {
    toModel: (value) => (value == null ? {} : { value }),
    fromModel: (model, previous) =>
      model.value !== undefined ? model.value : (previous ?? ''),
  };
}

export interface WarTextAreaRowAdapterFields<TRow extends object> {
  value: keyof TRow;
  label?: keyof TRow;
  placeholder?: keyof TRow;
  disabled?: keyof TRow;
  readOnly?: keyof TRow;
  required?: keyof TRow;
  error?: keyof TRow;
  hint?: keyof TRow;
  maxLength?: keyof TRow;
}

/** The optional row fields and the primitive type each one must hold to be copied into the model. */
const ROW_MODEL_FIELDS = [
  ['label', 'string'],
  ['placeholder', 'string'],
  ['disabled', 'boolean'],
  ['readOnly', 'boolean'],
  ['required', 'boolean'],
  ['error', 'string'],
  ['hint', 'string'],
  ['maxLength', 'number'],
] as const;

/** Reads a row into a binding model: the value as a string, plus each mapped field of the right type. */
function readRowModel<TRow extends object>(
  row: TRow,
  fields: WarTextAreaRowAdapterFields<TRow>,
): WarTextAreaBinding<TRow> {
  const model: WarTextAreaBinding<TRow> = { data: row };
  const rawValue = row[fields.value];
  if (typeof rawValue === 'string') model.value = rawValue;
  else if (rawValue == null) model.value = '';
  else model.value = String(rawValue);

  for (const [name, kind] of ROW_MODEL_FIELDS) {
    const key = fields[name];
    if (key === undefined) continue;
    const v = row[key];
    if (typeof v === kind) (model as Record<string, unknown>)[name] = v;
  }
  return model;
}

/** Writes the defined model fields back into a copy of the previous row. */
function writeRowModel<TRow extends object>(
  model: WarTextAreaBinding<TRow>,
  previous: TRow,
  fields: WarTextAreaRowAdapterFields<TRow>,
): TRow {
  const next: TRow = { ...previous };
  if (model.value !== undefined) {
    next[fields.value] = model.value as TRow[keyof TRow];
  }
  for (const [name] of ROW_MODEL_FIELDS) {
    const key = fields[name];
    const value = model[name];
    if (key !== undefined && value !== undefined) {
      next[key] = value as TRow[keyof TRow];
    }
  }
  return next;
}

/** Adapts a flat row/record object while preserving every unmapped property. */
export function createTextAreaRowAdapter<TRow extends object>(
  fields: WarTextAreaRowAdapterFields<TRow>,
): WarTextAreaAdapter<TRow, TRow> {
  return {
    toModel: (row) => readRowModel(row, fields),
    fromModel: (model, previous) => writeRowModel(model, previous, fields),
  };
}

export { createTextAreaStringAdapter as textAreaStringAdapter };

export { createTextAreaRowAdapter as textAreaRowAdapter };
