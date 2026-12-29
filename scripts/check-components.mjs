// Component weight checks: lazy leaks, undeclared features, orphan feature files, duplicate
// function bodies, unbalanced style braces, feature-default constants, changeset package names and naming of new/changed code (WARUI_BASE_REF, default origin/develop). Rules: CONTRIBUTING.md, "Component weight rules".
//   node scripts/check-components.mjs                    all checks (run `tsc -b packages/components` first)
//   node scripts/check-components.mjs --update-baseline  rewrite the duplicate baseline (see header of the JSON)
//   node scripts/check-components.mjs --shrink-baseline  drop baseline entries that no longer duplicate
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { findUnknownPackages } from './component-checks/changeset-packages.mjs';
import { checkDefaults } from './component-checks/defaults.mjs';
import { compareBaseline, findDuplicates, shrink } from './component-checks/duplicates.mjs';
import { findInternalsViolations } from './component-checks/internals.mjs';
import { findUndeclared } from './component-checks/lazy-declared.mjs';
import { checkNaming } from './component-checks/naming.mjs';
import { findOrphans } from './component-checks/orphans.mjs';
import { findUnbalancedStyles, KNOWN_UNBALANCED } from './component-checks/style-braces.mjs';
import { reportViolations, runFileSizeCheck } from '../tools/file-size/run.mjs';

const baselinePath = fileURLToPath(new URL('./component-checks/duplicates-baseline.json', import.meta.url));
const empty = { orphans: [], undeclared: [], duplicates: {} };
const loadBaseline = () => ({ ...empty, ...(existsSync(baselinePath) ? JSON.parse(readFileSync(baselinePath, 'utf8')) : {}) });
const save = (next) => writeFileSync(baselinePath, JSON.stringify({ ...loadBaseline(), ...next }, null, 2) + '\n');
/** Items outside the baseline (new) and baseline items that are gone (stale). */
const diff = (now, known) => ({ added: now.filter((x) => !known.includes(x)), stale: known.filter((x) => !now.includes(x)) });
const arg = process.argv[2];
let failed = 0;
const fail = (title, lines, hint) => {
  failed++;
  console.log(`FAIL ${title}`);
  lines.forEach((l) => console.log(`  ${l}`));
  console.log(`  -> ${hint}`);
};

const current = findDuplicates();
const orphansNow = findOrphans();
const undeclaredNow = findUndeclared();
if (arg === '--shrink-baseline') {
  const b = loadBaseline();
  const next = shrink(current, b.duplicates);
  save({ duplicates: next, orphans: b.orphans.filter((x) => orphansNow.includes(x)), undeclared: b.undeclared.filter((x) => undeclaredNow.includes(x)) });
  console.log(`baseline shrunk to ${Object.keys(next).length} duplicate group(s)`);
  process.exit(0);
}
if (arg === '--update-baseline') {
  if (existsSync(baselinePath)) {
    console.error('The baseline may only shrink: use --shrink-baseline. (Delete the file to rebuild it from scratch, reviewers will reject growth.)');
    process.exit(1);
  }
  save({ duplicates: current, orphans: orphansNow, undeclared: undeclaredNow });
  console.log(`baseline written: ${Object.keys(current).length} group(s)`);
  process.exit(0);
}

const lazy = spawnSync(process.execPath, [fileURLToPath(new URL('./check-lazy.mjs', import.meta.url))], { stdio: 'inherit' });
if (lazy.status) { failed++; console.log('FAIL lazy: a feature module is inside a core bundle (see LEAK lines above)'); }

const base = loadBaseline();
const und = diff(undeclaredNow, base.undeclared);
if (und.added.length) fail('features/ folder without `static features`', und.added, 'declare the features with defineFeatures({...}) in the component, or move the code into the core');
const orp = diff(orphansNow, base.orphans);
if (orp.added.length) fail('orphan feature files (nothing imports or loads them)', orp.added, 'load it from `load: () => import(...)`, add it to full.ts, or delete it');
const staleLists = [...und.stale.map((x) => `undeclared ${x}`), ...orp.stale.map((x) => `orphans ${x}`)];
if (staleLists.length) fail('baseline lists items that are fixed', staleLists, 'run `node scripts/check-components.mjs --shrink-baseline` and commit (the baseline only shrinks)');

const unknown = findUnknownPackages();
if (unknown.length) fail('changesets name packages that are not in the workspace', unknown, 'use the "name" of a packages/*/package.json (the components package is @warlockcode/warui; Blazor ships by NuGet and takes no changeset entry)');

const bad = checkDefaults();
if (bad.length) fail('feature prop defaults must be inline literals', bad.map((d) => `${d.file}:${d.line} ${d.feature}.${d.prop}: ${d.reason}`), 'write [] / {} / the literal inline; never share or freeze a default');

const braces = diff(findUnbalancedStyles(), KNOWN_UNBALANCED);
if (braces.added.length) fail('css`` literal with unbalanced braces', braces.added, 'close every rule inside the same literal');
if (braces.stale.length) fail('KNOWN_UNBALANCED lists files that are fixed', braces.stale, 'delete the entry in scripts/component-checks/style-braces.mjs');

const direct = findInternalsViolations();
if (direct.length) fail('direct ElementInternals calls (jsdom lacks these members)', direct, 'use the helpers in packages/components/src/functions/form/ (setInternalsFormValue, setInternalsValidity, isInternalsValid, handleInternalsReport, getCustomStates)');

const naming = checkNaming();
if (naming.length) fail('naming standard (CONTRIBUTING.md, unbreakable rule 4) in new or changed code', naming, 'rename to an approved verb + object, one function per file under functions/<area>/<kebab-name>.ts, full-word variables, one-line JSDoc');

if (reportViolations(runFileSizeCheck(process.cwd()).violations)) failed++;

const { added, stale } = compareBaseline(current, base.duplicates);
if (added.length)
  fail('duplicate function bodies in different files', added.flatMap((g) => [`${g.tokens} tokens, ${g.hash}:`, ...g.entries.map((e) => `  ${e}${g.fresh.includes(e) ? '  (new)' : ''}`)]), 'move the shared logic into a shared module (base/, features/shared/ or packages/core) and import it');
if (stale.length)
  fail('duplicates-baseline.json lists duplicates that are gone', stale.flatMap((g) => g.gone.map((e) => `${g.hash} ${e}`)), 'run `node scripts/check-components.mjs --shrink-baseline` and commit (the baseline only shrinks)');

console.log(`check-components: ${failed ? `${failed} check(s) failed` : 'ok'} (${Object.keys(current).length} baseline duplicate group(s))`);
process.exit(failed ? 1 : 0);
