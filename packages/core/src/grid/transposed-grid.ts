/** Transposes records into columns: one column per record, one row per field. */
export function transposeGridRows<T extends Record<string, unknown>>(
  rows: readonly T[],
  headerField: keyof T & string,
  fields?: readonly string[],
) {
  const names =
    fields ?? Object.keys(rows[0] ?? {}).filter((f) => f !== headerField);
  return {
    columns: rows.map((r) => ({
      id: String(r[headerField] as string | number),
      header: String(r[headerField] as string | number),
    })),
    rows: names.map((field) => ({
      field,
      ...Object.fromEntries(
        rows.map((r) => [String(r[headerField] as string | number), r[field]]),
      ),
    })),
  };
}
