/** Reads a field by name or dotted path; own properties only. */
export function getField(datum: unknown, path: string): unknown {
  if (datum === null || typeof datum !== 'object') return undefined;
  if (Object.prototype.hasOwnProperty.call(datum, path))
    return (datum as Record<string, unknown>)[path];
  let node: unknown = datum;
  for (const part of path.split('.')) {
    if (node === null || typeof node !== 'object') return undefined;
    if (!Object.prototype.hasOwnProperty.call(node, part)) return undefined;
    node = (node as Record<string, unknown>)[part];
  }
  return node;
}

/** A number, or null for null, undefined, NaN, Infinity and non-numeric text. */
export function parseNumber(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw === 'string' && raw.trim() !== '') {
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Whether any record has an own property with this name (or path). */
export const hasField = (rows: readonly unknown[], path: string): boolean =>
  rows.some((row) => getField(row, path) !== undefined);

export { getField as readField };

export { parseNumber as toNumber };
