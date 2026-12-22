// Downloads a published version from npm, NuGet and PyPI and checks what users really get.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { findAssetProblems, unpackNupkg } from './blazor-assets.mjs';
import { NPM_PACKAGES, findTarballProblems } from './npm-tarballs.mjs';

/** Turns a SemVer version into the PyPI form: 1.1.0-rc.1 becomes 1.1.0rc1. */
export function toPypiVersion(version) {
  return version.replace(
    /-(alpha|beta|rc)\.(\d+)$/,
    (_all, kind, number) =>
      `${{ alpha: 'a', beta: 'b', rc: 'rc' }[kind]}${number}`,
  );
}

/** Fetches a URL; a missing file or a server error is an Error, so the caller can try again. */
async function fetchOk(url) {
  const response = await fetch(url, {
    headers: { 'cache-control': 'no-cache' },
  });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
}

/** Saves a download in a temporary folder and returns its path. */
async function download(url, name) {
  const file = path.join(
    mkdtempSync(path.join(tmpdir(), 'warui-store-')),
    name,
  );
  writeFileSync(file, Buffer.from(await (await fetchOk(url)).arrayBuffer()));
  return file;
}

/** Checks the six npm packages: version, content and dist-tag. */
async function checkNpm(version) {
  const problems = [];
  const tag = version.includes('-') ? 'next' : 'latest';
  for (const name of NPM_PACKAGES) {
    const base = `https://registry.npmjs.org/@warlockcode%2f${name}`;
    const { dist } = await (await fetchOk(`${base}/${version}`)).json();
    const tags = (await (await fetchOk(base)).json())['dist-tags'];
    if (tags[tag] !== version)
      problems.push(`${name}: "${tag}" points to ${tags[tag]}`);
    const file = await download(dist.tarball, `${name}.tgz`);
    problems.push(
      ...findTarballProblems(file, version).map((text) => `${name}: ${text}`),
    );
  }
  return problems;
}

/** Checks the NuGet package: version and every browser file. */
async function checkNuget(version, tags) {
  const id = 'warui.blazor';
  const name = `${id}.${version}.nupkg`;
  const file = await download(
    `https://api.nuget.org/v3-flatcontainer/${id}/${version}/${name}`,
    name,
  );
  const unpacked = unpackNupkg(file);
  const problems = findAssetProblems(unpacked.assets, tags);
  if (unpacked.version !== version)
    problems.push(`version is ${unpacked.version}, expected ${version}`);
  return problems;
}

/** Checks that PyPI serves the wheel and the source archive. */
async function checkPypi(version) {
  const { urls } = await (
    await fetchOk(`https://pypi.org/pypi/warui/${toPypiVersion(version)}/json`)
  ).json();
  return ['bdist_wheel', 'sdist']
    .filter(
      (kind) =>
        !urls.some((file) => file.packagetype === kind && file.size > 0),
    )
    .map((kind) => `PyPI has no ${kind}`);
}

const STORES = { npm: checkNpm, nuget: checkNuget, pypi: checkPypi };

/** Checks one store, trying again until the version shows up or the time runs out. */
export async function findStoreProblems(store, version, tags, minutes = 0) {
  const deadline = Date.now() + minutes * 60_000;
  for (;;) {
    let problems;
    try {
      problems = await STORES[store](version, tags);
    } catch (error) {
      problems = [`${version} is not available: ${error.message}`];
    }
    if (!problems.length || Date.now() >= deadline) return problems;
    console.log(`${store}: not ready (${problems[0]}); next try in 30 s`);
    await new Promise((resolve) => setTimeout(resolve, 30_000));
  }
}
