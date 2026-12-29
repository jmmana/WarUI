// Fails when a proposed version bump understates the public API changes since a release.
// node scripts/api-surface/guard.mjs <component> --base <git ref> --bump patch|minor|major
//   [--recipe TypeName] [--draft <package name>] [--snapshot]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { draftChangelog, releaseGuard } from './compare.mjs';
import { apiSnapshot } from './snapshot.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** Snapshot of the sources of a git ref, unpacked beside the installed packages. */
export function snapshotOfRef(ref, options) {
  const folder = mkdtempSync(join(tmpdir(), 'api-surface-'));
  try {
    const paths = ['components', 'core', 'themes'].map(
      (n) => `packages/${n}/src`,
    );
    const archive = execFileSync(
      'git',
      ['-C', root, 'archive', ref, ...paths],
      {
        maxBuffer: 1 << 29,
      },
    );
    execFileSync('tar', ['-x', '-C', folder], { input: archive });
    mkdirSync(join(folder, 'packages/components'), { recursive: true });
    symlinkSync(
      join(root, 'packages/components/node_modules'),
      join(folder, 'packages/components/node_modules'),
      'junction',
    );
    return apiSnapshot({ ...options, root: folder });
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

export function formatReport(result) {
  const lines = [
    `Proposed ${result.proposedBump}, required ${result.requiredBump}: ${result.isAllowed ? 'passed' : 'FAILED'}`,
  ];
  for (const severity of ['major', 'minor', 'patch']) {
    const found = result.differences.filter((d) => d.severity === severity);
    if (!found.length) continue;
    lines.push('', `${severity} (${found.length})`);
    for (const d of found)
      lines.push(
        `  ${d.name}: ${d.explanation}${d.needsReview ? ' [needs review]' : ''}`,
      );
  }
  return lines.join('\n');
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      base: { type: 'string' },
      bump: { type: 'string' },
      recipe: { type: 'string', multiple: true },
      draft: { type: 'string' },
      snapshot: { type: 'boolean' },
    },
  });
  const [component] = positionals;
  const options = { component, recipes: values.recipe ?? [] };
  if (component && values.snapshot)
    return console.log(
      JSON.stringify(apiSnapshot({ ...options, root }), null, 1),
    );
  if (!component || !values.base || !values.bump)
    throw new Error(
      'Usage: guard.mjs <component> --base <ref> --bump patch|minor|major',
    );
  const result = releaseGuard(
    snapshotOfRef(values.base, options),
    apiSnapshot({ ...options, root }),
    values.bump,
  );
  console.log(
    values.draft ? draftChangelog(result, values.draft) : formatReport(result),
  );
  process.exitCode = result.isAllowed ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
