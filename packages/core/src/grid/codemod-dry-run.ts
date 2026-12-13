export interface WarGridCodemodRule {
  readonly from: string;
  readonly to: string;
}
export interface WarGridCodemodReport {
  readonly output: string;
  readonly changes: readonly { rule: string; count: number }[];
}

/** Applies identifier rename rules; with dryRun the source is returned unchanged but the report is filled. */
export function runGridCodemod(
  source: string,
  rules: readonly WarGridCodemodRule[],
  options: { dryRun?: boolean } = {},
): WarGridCodemodReport {
  let out = source;
  const changes: { rule: string; count: number }[] = [];
  for (const r of rules) {
    const re = new RegExp(
      `\\b${r.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`,
      'g',
    );
    const count = (out.match(re) ?? []).length;
    if (count) changes.push({ rule: `${r.from} -> ${r.to}`, count });
    out = out.replace(re, r.to);
  }
  return { output: options.dryRun ? source : out, changes };
}
