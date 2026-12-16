// Rule 7 baseline: compares a measurement with tools/file-size/baseline.json. The baseline only shrinks.
import { LIMITS, pickOver } from './lib.mjs';
import { readLines, resolveMoved, sumMovedLines } from './moved.mjs';

/** Compares file line counts: new files and grown baselined files fail; moved function lines do not count. */
function compareFiles(measured, known, movedLines) {
  const violations = [];
  for (const [name, size] of Object.entries(pickOver(measured.files, LIMITS.file))) {
    const effective = name in known ? size : size - (movedLines[name] ?? 0);
    if (!(name in known) && effective > LIMITS.file) violations.push({ kind: 'file', name, size, limit: LIMITS.file, reason: 'new' });
    else if (name in known && size > known[name]) violations.push({ kind: 'file', name, size, limit: LIMITS.file, reason: `grew from ${known[name]}` });
  }
  return violations;
}

/** Compares functions: baselined ones may not grow; moved ones pass when they did not grow; the rest are new. */
function compareFunctions(measured, known, resolved) {
  const violations = [];
  const limit = LIMITS.function;
  for (const [name, size] of Object.entries(pickOver(measured.functions, limit))) {
    if (name in resolved.moved) continue;
    const origin = resolved.grown[name];
    if (origin) violations.push({ kind: 'function', name, size, limit, reason: `moved from ${origin} (${readLines(known[origin])} lines) and grew` });
    else if (!(name in known)) violations.push({ kind: 'function', name, size, limit, reason: 'new' });
    else if (size > readLines(known[name])) violations.push({ kind: 'function', name, size, limit, reason: `grew from ${readLines(known[name])}` });
  }
  return violations;
}

/** Compares a measurement with the baseline and returns every violation. */
export function compareBaseline(measured, baseline) {
  const resolved = resolveMoved(measured, baseline);
  const movedLines = sumMovedLines(resolved.moved, measured);
  return [
    ...compareFiles(measured, baseline.files ?? {}, movedLines),
    ...compareFunctions(measured, baseline.functions ?? {}, resolved),
  ];
}

/** Builds the baseline from a measurement: everything over a limit, functions with their body hash. */
export function createBaseline(measured) {
  const functions = {};
  for (const [name, lines] of Object.entries(pickOver(measured.functions, LIMITS.function))) functions[name] = { lines, hash: measured.hashes[name] };
  return { files: pickOver(measured.files, LIMITS.file), functions };
}

/** Lowers or removes baseline entries and re-keys moved ones; never raises or adds. */
export function shrinkBaseline(measured, baseline) {
  const next = { files: {}, functions: {} };
  for (const [name, size] of Object.entries(baseline.files ?? {})) {
    const now = measured.files[name];
    if (now !== undefined && now > LIMITS.file) next.files[name] = Math.min(size, now);
  }
  const { moved } = resolveMoved(measured, baseline);
  const origins = Object.fromEntries(Object.entries(moved).map(([name, origin]) => [origin, name]));
  for (const [key, entry] of Object.entries(baseline.functions ?? {})) {
    const target = (measured.functions[key] ?? 0) > LIMITS.function ? key : origins[key];
    const now = target === undefined ? undefined : measured.functions[target];
    if (now === undefined || now <= LIMITS.function) continue;
    next.functions[target] = { lines: Math.min(readLines(entry), now), hash: measured.hashes[target] };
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
