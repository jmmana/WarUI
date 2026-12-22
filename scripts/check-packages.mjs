#!/usr/bin/env node
// Release gate: what npm, NuGet and PyPI get must be complete. Exits 1 with every problem found.
//   node scripts/check-packages.mjs source                         sideEffects covers every element
//   node scripts/check-packages.mjs assets [folder]                generated Blazor browser files
//   node scripts/check-packages.mjs nupkg <file> [version]         packed NuGet package
//   node scripts/check-packages.mjs npm <folder> <version>         packed npm tarballs
//   node scripts/check-packages.mjs stores <npm,nuget,pypi> <version> [minutes to wait]
import { fileURLToPath } from 'node:url';
import {
  findAssetProblems,
  listWrapperTags,
  unpackNupkg,
} from './package-checks/blazor-assets.mjs';
import { findPackProblems } from './package-checks/npm-tarballs.mjs';
import { findUnlistedFiles } from './package-checks/side-effects.mjs';
import { findStoreProblems } from './package-checks/stores.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const blazor = `${root}dotnet/src/WarUI.Blazor/`;
const tags = listWrapperTags(`${blazor}Generated`);

const commands = {
  source: () =>
    findUnlistedFiles(`${root}packages/components`).map(
      (name) =>
        `src/${name} registers elements but "sideEffects" does not list it`,
    ),
  assets: (folder = `${blazor}wwwroot`) => findAssetProblems(folder, tags),
  nupkg: (file, version) => {
    const unpacked = unpackNupkg(file);
    const problems = findAssetProblems(unpacked.assets, tags);
    if (version && unpacked.version !== version)
      problems.push(`version is ${unpacked.version}, expected ${version}`);
    return problems;
  },
  npm: (folder, version) => findPackProblems(folder, version),
  stores: async (names, version, minutes) => {
    const lists = await Promise.all(
      names
        .split(',')
        .map(async (store) =>
          (
            await findStoreProblems(store, version, tags, Number(minutes ?? 0))
          ).map((text) => `${store}: ${text}`),
        ),
    );
    return lists.flat();
  },
};

const [command, ...args] = process.argv.slice(2);
if (!commands[command]) {
  console.error(
    `Unknown command "${command ?? ''}". Use one of: ${Object.keys(commands).join(', ')}`,
  );
  process.exit(2);
}
const problems = await commands[command](...args);
for (const text of problems) console.error(`::error::${text}`);
console.log(
  problems.length
    ? `${command}: ${problems.length} problem(s)`
    : `${command}: ok`,
);
process.exitCode = problems.length ? 1 : 0;
