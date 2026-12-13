export interface WarGridUpgradeStep {
  readonly from: number;
  readonly to: number;
  readonly renames: Readonly<Record<string, string>>;
  readonly removed: readonly string[];
}

/** Plans an upgrade across majors: applies renames in order and flags removed options for manual review. */
export function planGridUpgrade(
  options: Record<string, unknown>,
  steps: readonly WarGridUpgradeStep[],
  from: number,
  to: number,
) {
  const applicable = steps
    .filter((s) => s.from >= from && s.to <= to)
    .sort((a, b) => a.from - b.from);
  let out = { ...options };
  const changed: string[] = [];
  const flagged: string[] = [];
  for (const s of applicable) {
    for (const [a, b] of Object.entries(s.renames)) {
      if (a in out) {
        out[b] = out[a];
        out = Object.fromEntries(Object.entries(out).filter(([k]) => k !== a));
        changed.push(`${a} -> ${b}`);
      }
    }
    for (const r of s.removed) if (r in out) flagged.push(r);
  }
  return { options: out, changed, flagged };
}
