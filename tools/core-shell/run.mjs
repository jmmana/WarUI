// Rule 1 (empty-shell core) ratchet. Run in CI after check-components; also runnable alone.
//   node tools/core-shell/run.mjs [--root <dir>] [--update-baseline]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compareBaseline, createBaseline, formatViolation, shrinkBaseline } from './baseline.mjs';
import { measureTree } from './lib.mjs';

const BASELINE_PATH = fileURLToPath(new URL('./baseline.json', import.meta.url));

/** Loads the committed baseline, or an empty one. */
export function loadBaseline(path = BASELINE_PATH) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}

/** Runs the check on a root and returns the violations and the measurement. */
export function runCoreShellCheck(root, baseline = loadBaseline()) {
  const measured = measureTree(root);
  return { measured, violations: compareBaseline(measured, baseline) };
}

/** Prints the violations; returns how many there are. */
export function reportViolations(violations) {
  if (violations.length) {
    console.log('FAIL core shell (CONTRIBUTING.md, unbreakable rule 1): a component core has own logic beyond its baseline');
    violations.forEach((violation) => console.log(`  ${formatViolation(violation)}`));
    console.log('  -> the core can only shrink. Nobody can raise the baseline.');
  }
  return violations.length;
}

/** Rewrites the baseline so it only shrinks (created from the measurement when missing). */
function updateBaseline(root) {
  const measured = measureTree(root);
  const exists = existsSync(BASELINE_PATH);
  const next = exists ? shrinkBaseline(measured, loadBaseline()) : createBaseline(measured);
  writeFileSync(BASELINE_PATH, JSON.stringify(next, null, 2) + '\n');
  console.log(`core-shell baseline ${exists ? 'shrunk' : 'created'}: ${Object.keys(next).length} component(s) with own logic`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const rootIndex = args.indexOf('--root');
  const root = rootIndex >= 0 ? args[rootIndex + 1] : process.cwd();
  if (args.includes('--update-baseline')) {
    updateBaseline(root);
  } else {
    const { measured, violations } = runCoreShellCheck(root);
    const count = reportViolations(violations);
    console.log(`core-shell: ${Object.keys(measured).length} components, ${violations.length} violation(s)`);
    process.exit(count ? 1 : 0);
  }
}
