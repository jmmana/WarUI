// Rule 1 baseline: own-logic function count per component. It only goes down; nobody can raise it.

/** Compares a measurement with the baseline: a component above its number, or new with any own logic, fails. */
export function compareBaseline(measured, baseline) {
  const violations = [];
  for (const [name, entry] of Object.entries(measured)) {
    const known = baseline[name];
    if (known === undefined && entry.logic > 0) violations.push({ name, logic: entry.logic, limit: 0, reason: 'new component with own logic' });
    else if (known !== undefined && entry.logic > known) violations.push({ name, logic: entry.logic, limit: known, reason: `grew from ${known}` });
  }
  return violations;
}

/** Builds the first baseline from a measurement. */
export function createBaseline(measured) {
  return Object.fromEntries(Object.entries(measured).filter(([, entry]) => entry.logic > 0).map(([name, entry]) => [name, entry.logic]));
}

/** Lowers or removes baseline entries; never raises or adds. */
export function shrinkBaseline(measured, baseline) {
  const next = {};
  for (const [name, count] of Object.entries(baseline)) {
    const now = measured[name]?.logic;
    if (now !== undefined && now > 0) next[name] = Math.min(count, now);
  }
  return next;
}

/** Formats a violation with a how-to-fix hint. */
export function formatViolation(violation) {
  return `${violation.name}: ${violation.logic} own-logic function(s), limit ${violation.limit} (${violation.reason}). Fix: move the logic into a feature or functions/ module; the core keeps only stubs and documented @exception members.`;
}
