// Stops a release whose version understates what changed in the public API
// since the last stable release.
// node scripts/api-surface/release-check.mjs <version to release>
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { releaseGuard } from './compare.mjs';
import { formatReport, snapshotOfRef } from './guard.mjs';
import { apiSnapshot } from './snapshot.mjs';

/** The components whose API is guarded. Add one line for each new one. */
export const GUARDED = [
  { component: 'image-editor', recipes: ['WarImageEditorState'] },
];

const VERSION = /^(\d+)\.(\d+)\.(\d+)(-[0-9A-Za-z.-]+)?$/;

const readParts = (version) => {
  const found = VERSION.exec(version);
  if (!found) throw new Error(`Not a version: "${version}"`);
  return found.slice(1, 4).map(Number);
};

const compareParts = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** The bump from a stable version to the target of `requested`. */
export function getBump(lastStable, requested) {
  const [from, to] = [readParts(lastStable), readParts(requested)];
  if (compareParts(to, from) <= 0)
    throw new Error(`${requested} does not come after ${lastStable}`);
  if (to[0] !== from[0]) return 'major';
  return to[1] !== from[1] ? 'minor' : 'patch';
}

/** The highest `ui-vX.Y.Z` tag, without prereleases. */
export function findLastStable(tags) {
  const versions = tags
    .map((tag) => /^ui-v(\d+\.\d+\.\d+)$/.exec(tag.trim())?.[1])
    .filter(Boolean);
  if (!versions.length) throw new Error('No stable ui-v* tag was found');
  return versions
    .sort((a, b) => compareParts(readParts(a), readParts(b)))
    .at(-1);
}

function main(requested) {
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const tags = execFileSync('git', ['-C', root, 'tag', '--list', 'ui-v*'])
    .toString()
    .split('\n');
  const last = findLastStable(tags);
  const bump = getBump(last, requested);
  console.log(`${requested} after ${last}: a ${bump} release`);
  for (const options of GUARDED) {
    const result = releaseGuard(
      snapshotOfRef(`ui-v${last}`, options),
      apiSnapshot({ ...options, root }),
      bump,
    );
    console.log(`\n${options.component}\n${formatReport(result)}`);
    if (!result.isAllowed) process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv[2] ?? '');
