

import { DEFAULT_ALLOWED_LICENSES, licenseAllowed } from './supply-chain-licenses.mjs';

export const severityRank = { low: 1, moderate: 2, high: 3, critical: 4 };

/** Lists the license problems of the runtime components. */
function listLicenseViolations(components, allowedLicenses) {
  const violations = [];
  for (const c of components) {
    if (c.scope !== 'runtime') continue;
    if (!c.license)
      violations.push({
        rule: 'license',
        package: `${c.name}@${c.version}`,
        message: 'No license declared.',
      });
    else if (!licenseAllowed(c.license, allowedLicenses))
      violations.push({
        rule: 'license',
        package: `${c.name}@${c.version}`,
        message: `License ${c.license} is not on the allowlist.`,
      });
  }
  return violations;
}

/** Adds the advisory problems and warnings to the two lists. */
function collectAdvisoryFindings({ components, advisories, exceptions, requireAudit, now }, violations, warnings) {
  if (advisories.status !== 'ok') {
    const entry = {
      rule: 'audit',
      message: `Advisory audit unavailable: ${advisories.reason ?? 'unknown reason'}.`,
    };
    (requireAudit ? violations : warnings).push(entry);
  } else {
    const runtime = new Set(
      components.filter((c) => c.scope === 'runtime').map((c) => c.name),
    );
    const valid = (e) =>
      e && e.reason && (!e.expires || new Date(e.expires) > now);
    for (const a of advisories.items) {
      if (!runtime.has(a.package)) continue;
      if ((severityRank[a.severity] ?? 0) < severityRank.high) continue;
      const exception = exceptions.find((e) => e.id === a.id);
      if (valid(exception)) {
        warnings.push({
          rule: 'advisory',
          package: a.package,
          message: `${a.id} (${a.severity}) excepted: ${exception.reason}`,
        });
      } else
        violations.push({
          rule: 'advisory',
          package: a.package,
          message: `${a.id} (${a.severity}): ${a.title ?? 'no title'}`,
        });
    }
  }
}

/**
 * Release rules. Returns `violations` (block the release) and `warnings`.
 * - a runtime dependency with a license outside the allowlist, or no license, blocks;
 * - a high or critical advisory on a runtime dependency blocks unless an unexpired exception
 *   (`{ id, reason, expires }`) names the advisory id;
 * - with `requireAudit`, an unavailable audit blocks; otherwise it is reported as a warning.
 */
export function evaluateRelease({
  components,
  advisories,
  exceptions = [],
  allowedLicenses = DEFAULT_ALLOWED_LICENSES,
  requireAudit = false,
  now = new Date(),
}) {
  const violations = listLicenseViolations(components, allowedLicenses);
  const warnings = [];
  collectAdvisoryFindings({ components, advisories, exceptions, requireAudit, now }, violations, warnings);
  return { violations, warnings };
}

/** Parses `pnpm audit --json` output into the shape evaluateRelease expects. */
export function parseAudit(output) {
  let data;
  try {
    data = JSON.parse(output);
  } catch {
    return {
      status: 'unavailable',
      reason: 'audit output was not JSON',
      items: [],
    };
  }
  if (data?.error)
    return {
      status: 'unavailable',
      reason: String(data.error.message ?? data.error.code ?? 'error'),
      items: [],
    };
  const items = Object.values(data?.advisories ?? {})
    .map((a) => ({
      id: String(a.github_advisory_id ?? a.id),
      package: a.module_name,
      severity: a.severity,
      title: a.title,
      withdrawn: Boolean(a.withdrawn),
    }))
    .filter((a) => !a.withdrawn);
  return { status: 'ok', items };
}
