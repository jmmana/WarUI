export interface WarGridDependencyLicense {
  readonly name: string;
  readonly license: string;
}

/** Third-party license report and permissive-only check. */
export function auditGridLicenses(
  deps: readonly WarGridDependencyLicense[],
  allowed: readonly string[] = [
    'MIT',
    'ISC',
    'BSD-2-Clause',
    'BSD-3-Clause',
    'Apache-2.0',
    '0BSD',
  ],
) {
  const violations = deps.filter((d) => !allowed.includes(d.license));
  const byLicense: Record<string, number> = {};
  for (const d of deps) byLicense[d.license] = (byLicense[d.license] ?? 0) + 1;
  return { ok: violations.length === 0, violations, byLicense };
}

/** Network audit: lists calls that target a host not in the allow list (the grid itself makes none). */
export function auditGridNetworkCalls(
  urls: readonly string[],
  allowedHosts: readonly string[] = [],
): string[] {
  return urls.filter((u) => {
    try {
      return !allowedHosts.includes(new URL(u).host);
    } catch {
      return true;
    }
  });
}
