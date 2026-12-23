// Rule 7 (small files) check. Used by scripts/check-components.mjs; also runnable alone.
//   node tools/file-size/run.mjs [--root <dir>] [--update-baseline]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { compareBaseline, createBaseline, formatViolation, shrinkBaseline } from './baseline.mjs';
import { measureTree } from './lib.mjs';

const BASELINE_PATH = fileURLToPath(new URL('./baseline.json', import.meta.url));

/** Loads the committed baseline, or an empty one. */
export function loadBaseline(path = BASELINE_PATH) {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : { files: {}, functions: {} };
}

/** Runs the check on a root and returns the violations and the counts. */
export function runFileSizeCheck(root, baseline = loadBaseline()) {
  const measured = measureTree(root);
  return { measured, violations: compareBaseline(measured, baseline) };
}

/** Prints the violations; returns how many there are. */
export function reportViolations(violations) {
  if (violations.length) {
    console.log('FAIL file size (CONTRIBUTING.md, unbreakable rule 7): files over 300 lines or functions over 50 lines');
    violations.forEach((violation) => console.log(`  ${formatViolation(violation)}`));
    console.log('  -> new code must fit the limits; baselined code may only shrink. Nobody can raise the baseline.');
  }
  return violations.length;
}

/** Rewrites the baseline so it only shrinks. */
function updateBaseline(root) {
  const measured = measureTree(root);
  const exists = existsSync(BASELINE_PATH);
  const next = exists ? shrinkBaseline(measured, loadBaseline()) : createBaseline(measured);
  writeFileSync(BASELINE_PATH, JSON.stringify(next, null, 2) + '\n');
  console.log(`file-size baseline ${exists ? 'shrunk' : 'created'}: ${Object.keys(next.files).length} file(s), ${Object.keys(next.functions).length} function(s)`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const rootIndex = args.indexOf('--root');
  const root = rootIndex >= 0 ? args[rootIndex + 1] : process.cwd();
  if (args.includes('--update-baseline')) {
    updateBaseline(root);
  } else {
    const { measured, violations } = runFileSizeCheck(root);
    const count = reportViolations(violations);
    console.log(`file-size: ${Object.keys(measured.files).length} files, ${violations.length} violation(s)`);
    process.exit(count ? 1 : 0);
  }
}
