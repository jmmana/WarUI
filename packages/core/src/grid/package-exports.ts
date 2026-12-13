export interface WarGridPackageJson {
  readonly exports?: Readonly<Record<string, unknown>>;
  readonly engines?: Readonly<Record<string, string>>;
}

/** Validates a package.json against the installation guide: import, require, types and style entry points. */
export function auditGridPackageExports(
  pkg: WarGridPackageJson,
  requiredStyles: readonly string[] = ['./styles/core.css'],
): string[] {
  const problems: string[] = [];
  const root = pkg.exports?.['.'] as Record<string, unknown> | undefined;
  for (const cond of ['import', 'require', 'types'])
    if (!root?.[cond]) problems.push(`exports["."].${cond} is missing`);
  for (const s of requiredStyles)
    if (!pkg.exports?.[s]) problems.push(`exports["${s}"] is missing`);
  if (!pkg.engines?.node) problems.push('engines.node is missing');
  return problems;
}
