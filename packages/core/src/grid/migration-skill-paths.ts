/** Resolves the migration skill files to ship for a major upgrade, in order. */
export function resolveGridMigrationSkills(
  available: readonly string[],
  from: number,
  to: number,
): string[] {
  const out: string[] = [];
  for (let v = from + 1; v <= to; v++) {
    const path = `skills/migrate-v${v}/SKILL.md`;
    if (available.includes(path)) out.push(path);
  }
  return out;
}
