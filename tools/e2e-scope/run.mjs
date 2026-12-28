// The browser specs a pull request runs. BASE is the branch it is compared with.
//   node tools/e2e-scope/run.mjs                      prints the spec files, one a line
//   node tools/e2e-scope/run.mjs --run [playwright]   runs them (the whole suite without BASE)
// Arguments go to git and Playwright as a list, never through a shell.
import { execFileSync, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readSpecs, selectSpecs } from './lib.mjs';

const require = createRequire(import.meta.url);
const playwright = () => require.resolve('@playwright/test/cli');

/** The files that differ from the base; a rename gives both names. */
export function readChangedFiles(root, base) {
  const output = execFileSync(
    'git',
    ['diff', '--name-only', '-z', '--no-renames', `${base}...HEAD`],
    {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
    },
  );
  return output.split('\0').filter(Boolean);
}

/** The spec files in the JSON report of `playwright test --list`. */
export function parseListed(report) {
  const { suites = [] } = JSON.parse(report);
  return suites.map((suite) => `e2e/${suite.file}`);
}

/** What `--only-changed` selects by itself. */
function readSelected(root, base) {
  const report = execFileSync(
    process.execPath,
    [
      playwright(),
      'test',
      `--only-changed=${base}`,
      '--list',
      '--reporter=json',
      '--pass-with-no-tests',
    ],
    { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 },
  );
  return parseListed(report);
}

/** A file argument of Playwright is a pattern: this one matches that file only. */
export const formatFilter = (file) =>
  `/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`;

/** The arguments of the run, or undefined when there is nothing to run. */
export function formatRunArguments(passed, selection) {
  if (!selection || selection.isEverything) return ['test', ...passed];
  if (!selection.files.length) return undefined;
  // A shard may get none of a short list.
  return [
    'test',
    ...passed,
    '--pass-with-no-tests',
    ...selection.files.map(formatFilter),
  ];
}

/** Prints or runs, and answers the exit code. */
function main(argv, env) {
  const root = process.cwd();
  const isRun = argv[0] === '--run';
  const base = env.BASE;
  const selection = base
    ? selectSpecs(root, readChangedFiles(root, base), readSelected(root, base))
    : undefined;
  if (selection) {
    const { files, components, unmapped, total, isEverything } = selection;
    console.error(`Components reached: ${components.join(', ') || 'none'}.`);
    // Quoted: a file name is printed, never read as a log command.
    if (unmapped.length)
      console.error(`Not mapped to specs: ${JSON.stringify(unmapped)}.`);
    console.error(
      `${files.length} of ${total} spec files${isEverything ? ': running everything' : ''}.`,
    );
  }
  if (!isRun) {
    if (!base) console.error('Set BASE to the branch to compare with.');
    else
      console.log(
        (selection.isEverything
          ? readSpecs(root).map(({ file }) => file)
          : selection.files
        ).join('\n'),
      );
    return base ? 0 : 2;
  }
  const args = formatRunArguments(argv.slice(1), selection);
  if (!args) return 0;
  if (selection && !selection.isEverything)
    console.error(selection.files.join('\n'));
  return (
    spawnSync(process.execPath, [playwright(), ...args], {
      cwd: root,
      stdio: 'inherit',
    }).status ?? 1
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href)
  process.exit(main(process.argv.slice(2), process.env));
