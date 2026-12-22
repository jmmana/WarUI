// Checks the browser files the Blazor package ships: a folder (wwwroot) or a packed .nupkg.
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { findUndefinedElements } from './defined-elements.mjs';

/** Files that must always be there; the first one is written by hand, the rest are generated. */
export const REQUIRED_FILES = [
  'warui-interop.js',
  'warui.mjs',
  'warui-locale-es.mjs',
  'warui-licenses.md',
];

const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*(["'`])(\.{1,2}\/[^"'`\n]+?)\1/g;

/** Lists the relative files a module imports, statically or on demand. */
export function listImports(source) {
  return [...new Set([...source.matchAll(IMPORT)].map((match) => match[2]))];
}

/** Wrappers that exist only for the wrapper generator's own tests. */
const TEST_ONLY_TAGS = ['war-fixture'];

/** Lists the custom element tags the generated Razor wrappers render. */
export function listWrapperTags(generatedDir) {
  const tags = new Set();
  for (const name of readdirSync(generatedDir)) {
    if (!/\.razor(\.cs)?$/.test(name)) continue;
    const source = readFileSync(path.join(generatedDir, name), 'utf8');
    for (const match of source.matchAll(
      /<(war-[a-z0-9-]+)|OpenElement\([^,]+,\s*"(war-[a-z0-9-]+)"/g,
    ))
      tags.add(match[1] ?? match[2]);
  }
  return [...tags].filter((tag) => !TEST_ONLY_TAGS.includes(tag)).sort();
}

/** Unpacks a .nupkg and returns its version and static web assets folder. */
export function unpackNupkg(file) {
  const dir = mkdtempSync(path.join(tmpdir(), 'warui-nupkg-'));
  execFileSync('unzip', ['-q', '-o', file, '-d', dir]);
  const nuspec = readdirSync(dir).find((name) => name.endsWith('.nuspec'));
  const version =
    nuspec &&
    /<version>([^<]+)</.exec(readFileSync(path.join(dir, nuspec), 'utf8'))?.[1];
  return { version, assets: path.join(dir, 'staticwebassets') };
}

/** Returns every problem found in the assets folder; an empty list means it can ship. */
export function findAssetProblems(dir, tags = []) {
  const problems = REQUIRED_FILES.filter((name) => {
    const file = path.join(dir, name);
    return !existsSync(file) || statSync(file).size === 0;
  }).map((name) => `missing or empty: ${name}`);
  if (!existsSync(dir)) return problems;
  const sources = readdirSync(dir)
    .filter((name) => /\.m?js$/.test(name))
    .map((name) => [name, readFileSync(path.join(dir, name), 'utf8')]);
  for (const [name, source] of sources)
    for (const target of listImports(source))
      if (!existsSync(path.join(dir, target)))
        problems.push(`${name} imports ${target}, which is not in the package`);
  for (const tag of findUndefinedElements(dir, tags))
    problems.push(`no file defines <${tag}>, which has a Blazor wrapper`);
  return problems;
}
