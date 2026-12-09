export type PasteType = 'text' | 'number' | 'boolean' | 'date' | 'enum';

export interface PasteColumnType {
  readonly type: PasteType;
  readonly options?: readonly string[];
  readonly min?: number;
  readonly max?: number;
  readonly maxLength?: number;
}

export type PasteCellResult =
  | { readonly ok: true; readonly value: string | number | boolean | null }
  | { readonly ok: false; readonly reason: string };

/** Converts pasted text to the column type. Blank text becomes null. Never throws. */
export function coercePastedValue(
  text: string,
  column: PasteColumnType,
): PasteCellResult {
  const raw = text.trim();
  if (raw === '') return { ok: true, value: null };
  switch (column.type) {
    case 'number': {
      const n = Number(raw.replace(/[\s,](?=\d{3}\b)/g, ''));
      if (!Number.isFinite(n))
        return { ok: false, reason: `"${raw}" is not a number` };
      if (column.min !== undefined && n < column.min)
        return {
          ok: false,
          reason: `${String(n)} is below the minimum ${String(column.min)}`,
        };
      if (column.max !== undefined && n > column.max)
        return {
          ok: false,
          reason: `${String(n)} is above the maximum ${String(column.max)}`,
        };
      return { ok: true, value: n };
    }
    case 'boolean': {
      if (/^(true|yes|y|1)$/i.test(raw)) return { ok: true, value: true };
      if (/^(false|no|n|0)$/i.test(raw)) return { ok: true, value: false };
      return { ok: false, reason: `"${raw}" is not a yes or no value` };
    }
    case 'date': {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(raw))
        return { ok: false, reason: `"${raw}" is not a date (use YYYY-MM-DD)` };
      const d = new Date(raw + 'T00:00:00Z');
      return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== raw
        ? { ok: false, reason: `"${raw}" is not a real date` }
        : { ok: true, value: raw };
    }
    case 'enum': {
      const hit = column.options?.find(
        (o) => o.toLowerCase() === raw.toLowerCase(),
      );
      return hit === undefined
        ? {
            ok: false,
            reason: `"${raw}" is not one of ${(column.options ?? []).join(', ')}`,
          }
        : { ok: true, value: hit };
    }
    default:
      return column.maxLength !== undefined && raw.length > column.maxLength
        ? {
            ok: false,
            reason: `Text is longer than ${String(column.maxLength)} characters`,
          }
        : { ok: true, value: raw };
  }
}

export interface PasteValidation {
  readonly values: (string | number | boolean | null)[][];
  readonly errors: {
    readonly row: number;
    readonly column: number;
    readonly reason: string;
  }[];
}

/** Validates a pasted matrix against the column types starting at `startColumn`. Invalid cells become null and are listed. */
export function validatePastedMatrix(
  matrix: readonly (readonly string[])[],
  columns: readonly PasteColumnType[],
  startColumn = 0,
): PasteValidation {
  const errors: PasteValidation['errors'] = [];
  const values = matrix.map((row, r) =>
    row.map((cell, c) => {
      const column = columns[startColumn + c];
      if (!column) return null;
      const result = coercePastedValue(cell, column);
      if (result.ok) return result.value;
      errors.push({ row: r, column: startColumn + c, reason: result.reason });
      return null;
    }),
  );
  return { values, errors };
}
