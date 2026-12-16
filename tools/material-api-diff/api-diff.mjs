// Material API diff: which public members of a WarUI component Material also has.
//   node tools/material-api-diff/api-diff.mjs <component> [--json] [--material-dir <path>]
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { extractMaterialApi, loadManifest } from './material-api.mjs';
import { extractWarApi } from './war-api.mjs';

const map = JSON.parse(
  readFileSync(new URL('./material-map.json', import.meta.url), 'utf8'),
);
const KINDS = ['properties', 'methods', 'events', 'slots', 'parts'];

/** Normalizes a member name for matching: lowercase, no dashes, no war- event prefix. */
export function normalizeName(name) {
  return name
    .replace(/^war-/, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

/** Builds a lookup from normalized name to its alias group key. */
export function buildAliasLookup(aliases) {
  const lookup = new Map();
  for (const group of aliases) {
    const key = normalizeName(group[0]);
    for (const name of group) lookup.set(normalizeName(name), key);
  }
  return lookup;
}

/** Compares two name lists into native, extra (WarUI only) and missing (Material only). */
export function compareNames(warNames, materialNames, lookup) {
  const keyOf = (name) =>
    lookup.get(normalizeName(name)) ?? normalizeName(name);
  const materialKeys = new Map(
    materialNames.map((name) => [keyOf(name), name]),
  );
  const warKeys = new Set(warNames.map(keyOf));
  return {
    native: warNames.filter((name) => materialKeys.has(keyOf(name))).sort(),
    extra: warNames.filter((name) => !materialKeys.has(keyOf(name))).sort(),
    missing: materialNames.filter((name) => !warKeys.has(keyOf(name))).sort(),
  };
}

/** Diffs one component against its Material reference. */
export function diffComponent(component, manifest, tag, materialDir) {
  const war = extractWarApi(component);
  const material = extractMaterialApi(manifest, tag, materialDir);
  if (!material) return undefined;
  const lookup = buildAliasLookup(map.aliases);
  const names = { ...war, properties: war.properties.map((p) => p.name) };
  const result = {};
  for (const kind of KINDS)
    result[kind] = compareNames(names[kind], material[kind], lookup);
  return result;
}

/** Formats the diff as markdown with a count line. */
export function formatMarkdown(component, tag, diff) {
  const total = (key) =>
    KINDS.reduce((sum, kind) => sum + diff[kind][key].length, 0);
  const out = [
    `# API diff: ${component} vs ${tag} (Material Web)`,
    '',
    `Native ${total('native')} | EXTRA (WarUI only, lazy-load candidates) ${total('extra')} | Missing (Material only) ${total('missing')}`,
  ];
  for (const [title, key] of [
    ['In both (native)', 'native'],
    ['EXTRA: only in WarUI', 'extra'],
    ['Missing: only in Material', 'missing'],
  ]) {
    out.push('', `## ${title}`);
    for (const kind of KINDS)
      out.push(
        `- ${kind} (${diff[kind][key].length}): ${diff[kind][key].join(', ') || '-'}`,
      );
  }
  return out.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const dirIndex = args.indexOf('--material-dir');
  const materialDir =
    dirIndex >= 0 ? args[dirIndex + 1] : 'node_modules/@material/web';
  const component = args.find(
    (a) => !a.startsWith('--') && (dirIndex < 0 || a !== args[dirIndex + 1]),
  );
  const asJson = args.includes('--json');
  if (!component) {
    console.error(
      'usage: node tools/material-api-diff/api-diff.mjs <component> [--json] [--material-dir <path>]',
    );
    process.exitCode = 1;
    return;
  }
  const tag = map.components[component];
  if (!tag) {
    const message = `No Material reference for ${component}.`;
    console.log(
      asJson ? JSON.stringify({ component, material: null, message }) : message,
    );
    return;
  }
  const manifest = existsSync(materialDir)
    ? loadManifest(materialDir)
    : undefined;
  if (!manifest) {
    console.error(
      `Material Web not found at ${materialDir}. Install @material/web@2.5.0 and pass its folder: --material-dir <path>/node_modules/@material/web`,
    );
    process.exitCode = 1;
    return;
  }
  const diff = diffComponent(component, manifest, tag, materialDir);
  if (!diff) {
    console.error(`Tag ${tag} not found in the manifest.`);
    process.exitCode = 1;
    return;
  }
  console.log(
    asJson
      ? JSON.stringify({ component, material: tag, ...diff }, null, 2)
      : formatMarkdown(component, tag, diff),
  );
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
