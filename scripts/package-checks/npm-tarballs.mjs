// Checks the npm tarballs: right version, no workspace ranges, and every exported file inside.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

/** The npm packages in publish order, without the @warlockcode/ scope. */
export const NPM_PACKAGES = [
  'warui-core',
  'warui-themes',
  'warui',
  'warui-react',
  'warui-angular',
  'warui-vue',
];

/** Lists the file targets of an `exports` value (string, conditions or subpaths). */
export function listTargets(value) {
  if (typeof value === 'string') return [value];
  return value ? Object.values(value).flatMap(listTargets) : [];
}

/** Returns the problems of one manifest, given the files its tarball holds. */
export function findManifestProblems(manifest, files, version) {
  const problems = [];
  if (version && manifest.version !== version)
    problems.push(`version is ${manifest.version}, expected ${version}`);
  for (const group of [
    'dependencies',
    'peerDependencies',
    'optionalDependencies',
  ])
    for (const [name, range] of Object.entries(manifest[group] ?? {}))
      if (range.startsWith('workspace:'))
        problems.push(`${group}.${name} still says ${range}`);
  const targets = [
    manifest.main,
    manifest.module,
    manifest.types,
    ...listTargets(manifest.exports),
  ];
  for (const target of new Set(targets.filter(Boolean))) {
    const file = target.replace(/^\.\//, '');
    const [start, end] = file.split('*');
    const isPresent =
      end === undefined
        ? files.includes(file)
        : files.some((name) => name.startsWith(start) && name.endsWith(end));
    if (!isPresent)
      problems.push(`exports ${target}, which is not in the package`);
  }
  return problems;
}

/** Returns the problems of one .tgz file. */
export function findTarballProblems(file, version) {
  const options = { encoding: 'utf8', maxBuffer: 1 << 28 };
  const files = execFileSync('tar', ['-tzf', file], options)
    .split('\n')
    .map((name) => name.replace(/^package\//, ''));
  const manifest = JSON.parse(
    execFileSync('tar', ['-xzOf', file, 'package/package.json'], options),
  );
  return findManifestProblems(manifest, files, version);
}

/** Returns the problems of the six tarballs `pnpm pack` wrote in a folder. */
export function findPackProblems(dir, version) {
  return NPM_PACKAGES.flatMap((name) => {
    const file = path.join(dir, `warlockcode-${name}-${version}.tgz`);
    if (!existsSync(file))
      return [`${name}: ${path.basename(file)} was not packed`];
    return findTarballProblems(file, version).map((text) => `${name}: ${text}`);
  });
}
