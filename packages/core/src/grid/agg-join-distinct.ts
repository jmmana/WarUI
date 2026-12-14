export interface GridJoinAggOptions {
  readonly joinSeparator?: string;
  readonly joinMaxLength?: number;
  readonly locale?: string;
}

/** Distinct values sorted with locale collation, cut with "+N more" when over the maximum length. */
export function gridJoinDistinct(
  values: readonly unknown[],
  opts: GridJoinAggOptions = {},
): string {
  const sep = opts.joinSeparator ?? ', ';
  const distinct = [
    ...new Set(values.filter((v) => v !== null && v !== undefined).map(String)),
  ].sort((a, b) => a.localeCompare(b, opts.locale));
  const max = opts.joinMaxLength;
  if (max === undefined || distinct.length <= max) return distinct.join(sep);
  return (
    distinct.slice(0, max).join(sep) + sep + `+${distinct.length - max} more`
  );
}
