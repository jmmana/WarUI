// Rule 7 baseline: compares a measurement with tools/file-size/baseline.json. The baseline only shrinks.
import { LIMITS, pickOver } from './lib.mjs';

/** Finds the violations of one kind: new items over the limit and baselined items that grew. */
function compareKind(sizes, known, limit, kind) {
  const violations = [];
  for (const [name, size] of Object.entries(pickOver(sizes, limit))) {
    if (!(name in known)) violations.push({ kind, name, size, limit, reason: 'new' });
    else if (size > known[name]) violations.push({ kind, name, size, limit, reason: `grew from ${known[name]}` });
  }
  return violations;
}

/** Compares a measurement with the baseline and returns every violation. */
export function compareBaseline(measured, baseline) {
  return [
    ...compareKind(measured.files, baseline.files ?? {}, LIMITS.file, 'file'),
    ...compareKind(measured.functions, baseline.functions ?? {}, LIMITS.function, 'function'),
  ];
}

/** Builds the baseline from a measurement: everything over a limit, with its size. */
export function createBaseline(measured) {
  return { files: pickOver(measured.files, LIMITS.file), functions: pickOver(measured.functions, LIMITS.function) };
}

/** Lowers or removes baseline entries to match a measurement; never raises or adds. */
export function shrinkBaseline(measured, baseline) {
  const next = { files: {}, functions: {} };
  for (const [kind, limit] of [['files', LIMITS.file], ['functions', LIMITS.function]]) {
    for (const [name, size] of Object.entries(baseline[kind] ?? {})) {
      const now = measured[kind][name];
      if (now !== undefined && now > limit) next[kind][name] = Math.min(size, now);
    }
  }
  return next;
}

/** Formats a violation as a clear message with a how-to-fix hint. */
export function formatViolation(violation) {
  const noun = violation.kind === 'file' ? 'lines' : 'lines (declaration to closing brace)';
  const fix = violation.kind === 'file'
    ? 'split it by purpose into files named after what they do (grid-sort.ts, slider-keyboard.ts), never numbered'
    : 'split it into smaller functions, one purpose each (rule 4 naming)';
  return `${violation.name}: ${violation.size} ${noun}, limit ${violation.limit} (${violation.reason}). Fix: ${fix}.`;
}
