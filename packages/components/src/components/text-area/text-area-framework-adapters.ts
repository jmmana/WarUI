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

/** Adapts a flat row/record object while preserving every unmapped property. */
export function createTextAreaRowAdapter<TRow extends object>(
  fields: WarTextAreaRowAdapterFields<TRow>,
): WarTextAreaAdapter<TRow, TRow> {
  return {
    toModel(row) {
      const model: WarTextAreaBinding<TRow> = { data: row };
      const rawValue = row[fields.value];
      if (typeof rawValue === 'string') model.value = rawValue;
      else if (rawValue == null) model.value = '';
      else model.value = String(rawValue);

      if (fields.label !== undefined) {
        const v = row[fields.label];
        if (typeof v === 'string') model.label = v;
      }
      if (fields.placeholder !== undefined) {
        const v = row[fields.placeholder];
        if (typeof v === 'string') model.placeholder = v;
      }
      if (fields.disabled !== undefined) {
        const v = row[fields.disabled];
        if (typeof v === 'boolean') model.disabled = v;
      }
      if (fields.readOnly !== undefined) {
        const v = row[fields.readOnly];
        if (typeof v === 'boolean') model.readOnly = v;
      }
      if (fields.required !== undefined) {
        const v = row[fields.required];
        if (typeof v === 'boolean') model.required = v;
      }
      if (fields.error !== undefined) {
        const v = row[fields.error];
        if (typeof v === 'string') model.error = v;
      }
      if (fields.hint !== undefined) {
        const v = row[fields.hint];
        if (typeof v === 'string') model.hint = v;
      }
      if (fields.maxLength !== undefined) {
        const v = row[fields.maxLength];
        if (typeof v === 'number') model.maxLength = v;
      }
      return model;
    },
    fromModel(model, previous) {
      const next: TRow = { ...previous };
      if (model.value !== undefined) {
        next[fields.value] = model.value as TRow[keyof TRow];
      }
      if (fields.label !== undefined && model.label !== undefined) {
        next[fields.label] = model.label as TRow[keyof TRow];
      }
      if (fields.placeholder !== undefined && model.placeholder !== undefined) {
        next[fields.placeholder] = model.placeholder as TRow[keyof TRow];
      }
      if (fields.disabled !== undefined && model.disabled !== undefined) {
        next[fields.disabled] = model.disabled as TRow[keyof TRow];
      }
      if (fields.readOnly !== undefined && model.readOnly !== undefined) {
        next[fields.readOnly] = model.readOnly as TRow[keyof TRow];
      }
      if (fields.required !== undefined && model.required !== undefined) {
        next[fields.required] = model.required as TRow[keyof TRow];
      }
      if (fields.error !== undefined && model.error !== undefined) {
        next[fields.error] = model.error as TRow[keyof TRow];
      }
      if (fields.hint !== undefined && model.hint !== undefined) {
        next[fields.hint] = model.hint as TRow[keyof TRow];
      }
      if (fields.maxLength !== undefined && model.maxLength !== undefined) {
        next[fields.maxLength] = model.maxLength as TRow[keyof TRow];
      }
      return next;
    },
  };
}

export { createTextAreaStringAdapter as textAreaStringAdapter };

export { createTextAreaRowAdapter as textAreaRowAdapter };
