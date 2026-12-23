// Rule 7: a function that only MOVES to another file without growing is not new.
import { LIMITS } from './lib.mjs';

const COMPONENT_FOLDER = /^packages\/components\/src\/components\/[^/]+\//;
const PACKAGE_FOLDER = /^(packages\/[^/]+\/|tools\/[^/]+\/|scripts\/)/;

/** Reads the line count of a baseline function entry. */
export function readLines(entry) {
  return typeof entry === 'number' ? entry : entry.lines;
}

/** Splits a key into its file and its member name (without class). */
function splitKey(key) {
  const [file, member] = key.split(' :: ');
  return { file, name: member.split('.').pop().replace(/#\d+$/, '') };
}

/** Resolves the folder that scopes the name fallback. */
function resolveScope(file) {
  return (file.match(COMPONENT_FOLDER) ?? file.match(PACKAGE_FOLDER) ?? [file])[0];
}

/** Lists the baseline keys that no longer hold an oversize function (gone or shrunk to a wrapper) and are not yet claimed. */
function listFreeKeys(baseline, measured, claimed) {
  return Object.keys(baseline.functions ?? {}).filter((key) => !((measured.functions[key] ?? 0) > LIMITS.function) && !claimed.has(key));
}

/** Finds the baseline function a new function moved from, by body hash then by name in the same folder. */
export function findOrigin(name, measured, baseline, freeKeys) {
  const here = splitKey(name);
  const byHash = freeKeys.filter((key) => baseline.functions[key].hash === measured.hashes[name]);
  const byName = freeKeys.filter((key) => {
    const there = splitKey(key);
    return there.name === here.name && resolveScope(there.file) === resolveScope(here.file);
  });
  const pool = byHash.length ? byHash : byName;
  const size = measured.functions[name];
  const fits = pool.filter((key) => readLines(baseline.functions[key]) >= size);
  const pick = (keys, order) => keys.sort((a, b) => order * (readLines(baseline.functions[a]) - readLines(baseline.functions[b])))[0];
  return fits.length ? pick(fits, 1) : pick(pool, -1);
}

/** Resolves moved functions: `moved` pass (key to origin), `grown` moved but bigger, `fresh` truly new. */
export function resolveMoved(measured, baseline) {
  const moved = {};
  const grown = {};
  const fresh = [];
  const claimed = new Set();
  const known = baseline.functions ?? {};
  for (const [name, size] of Object.entries(measured.functions)) {
    if (size <= LIMITS.function || name in known) continue;
    const origin = findOrigin(name, measured, baseline, listFreeKeys(baseline, measured, claimed));
    if (!origin) { fresh.push(name); continue; }
    claimed.add(origin);
    if (size <= readLines(known[origin])) moved[name] = origin;
    else grown[name] = origin;
  }
  return { moved, grown, fresh };
}

/** Sums the lines of moved functions per file. */
export function sumMovedLines(moved, measured) {
  const totals = {};
  for (const name of Object.keys(moved)) {
    const { file } = splitKey(name);
    totals[file] = (totals[file] ?? 0) + measured.functions[name];
  }
  return totals;
}
