// Builds what `astro dev` reads from disk and a fresh checkout does not have: the workspace packages
// (their exports point at dist/) and two generated data files. Without the packages every page is a 500.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));

/** Runs one command from the repo root and stops the dev start if it fails. */
function runStep(command, args) {
  const { status, error } = spawnSync(command, args, {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  });
  if (error) throw error;
  if (status !== 0) process.exit(status ?? 1);
}

// Incremental: a few seconds when nothing changed.
runStep('pnpm', ['--filter', 'docs^...', 'run', 'build']);
// Slower and rarely changing: made once. `pnpm --filter docs build` refreshes them.
if (!existsSync(`${root}apps/docs/public/functions/catalog.json`))
  runStep('node', [
    'scripts/function-catalog/generate.mjs',
    '--site',
    '--quiet',
  ]);
if (!existsSync(`${root}apps/docs/src/data/bundle-sizes.json`))
  runStep('node', ['apps/docs/scripts/measure-bundles.mjs']);
