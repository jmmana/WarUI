/**
 * Which browser specs a change needs on top of `playwright --only-changed`: that one follows
 * the imports of a spec, but most specs load a component from a built page, so a change
 * inside a component selects none of them.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';

const SOURCE = 'packages/components/src';
const COMPONENT = /^packages\/components\/src\/components\/([^/]+)\//;
const EXAMPLE = /^apps\/docs\/src\/examples\/([^/]+)\//;
const NOT_SHIPPED =
  /\.(test|spec|test-d|stories)\.tsx?$|\/(__fixtures__|__tests__|test-support)\//;
const IMPORT =
  /(?:\b(?:import|export)\s+(?!type\s)(?:[^'"`;]*?\sfrom\s*)?|\bimport\s*\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g;
const LOCAL = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.\/[^'"]+)['"]/g;
const FIXTURE = /\/e2e\/fixtures\/[\w./-]+\.(?:html|ts|js)/g;
/** Specs that load many components without naming them: any change to what ships runs them. */
const WIDE =
  /^e2e\/(docs|docs-example-chunks|ssr|samples[\w-]*|blazor-integrations)\.spec\.ts$/;
const WRAPPER = /^(packages\/(react|vue|angular)|dotnet|apps\/samples)\//;

/** Every file under a folder, as repo paths with forward slashes. */
function listFiles(root, folder) {
  const start = join(root, folder);
  if (!existsSync(start)) return [];
  return readdirSync(start, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      relative(root, join(entry.parentPath, entry.name)).split(sep).join('/'),
    );
}

/** The source file an import specifier stands for, or undefined. */
function findTarget(known, from, specifier) {
  const path = posix.join(posix.dirname(from), specifier);
  const bare = path.replace(/\.js$/, '');
  return [`${bare}.ts`, `${bare}.tsx`, path, `${bare}/index.ts`].find((one) =>
    known.has(one),
  );
}

/** For each source file of the library, the files that import it. */
export function readImporters(root) {
  const files = listFiles(root, SOURCE).filter(
    (file) => /\.tsx?$/.test(file) && !NOT_SHIPPED.test(file),
  );
  const known = new Set(files);
  const importers = new Map();
  for (const file of files) {
    for (const [, specifier] of readFileSync(join(root, file), 'utf8').matchAll(
      IMPORT,
    )) {
      const target = findTarget(known, file, specifier);
      if (!target) continue;
      if (!importers.has(target)) importers.set(target, new Set());
      importers.get(target).add(file);
    }
  }
  return importers;
}

/**
 * The components a change reaches: those whose files changed, those that import a changed
 * library file (directly or not), and those whose docs examples changed.
 */
export function findChangedComponents(changed, importers, names) {
  const reached = new Set(
    changed.filter(
      (file) => file.startsWith(`${SOURCE}/`) && !NOT_SHIPPED.test(file),
    ),
  );
  // A Set grows while it is walked, so this follows the importers all the way up.
  for (const file of reached)
    for (const user of importers.get(file) ?? []) reached.add(user);
  const found = [
    ...[...reached].map((file) => file.match(COMPONENT)?.[1]),
    ...changed
      .map((file) => file.match(EXAMPLE)?.[1])
      .filter((name) => names.includes(name)),
  ];
  return [...new Set(found.filter(Boolean))].sort();
}

/** The component folders and, for each, the tags it declares. */
export function readComponents(root) {
  const base = `${SOURCE}/components`;
  const components = new Map();
  for (const file of listFiles(root, base)) {
    const name = file.match(COMPONENT)?.[1];
    if (!name) continue;
    if (!components.has(name)) components.set(name, new Set([`war-${name}`]));
    if (!file.endsWith('.ts') || NOT_SHIPPED.test(file)) continue;
    for (const [, tag] of readFileSync(join(root, file), 'utf8').matchAll(
      /'(war-[a-z0-9-]+)'\s*:\s*War/g,
    )) {
      components.get(name).add(tag);
    }
  }
  return components;
}

/** A spec with the local helpers it imports and the fixture pages it opens. */
function readSpecText(root, file, seen = new Set()) {
  if (
    seen.has(file) ||
    !existsSync(join(root, file)) ||
    !statSync(join(root, file)).isFile()
  )
    return '';
  seen.add(file);
  const text = readFileSync(join(root, file), 'utf8');
  const helpers = [...text.matchAll(LOCAL)].map(([, one]) =>
    posix.join(dirname(file), one).replace(/\.js$/, '.ts'),
  );
  const pages = [...text.matchAll(FIXTURE)].map(([one]) => one.slice(1));
  return [
    text,
    ...[...helpers, ...pages].map((one) => readSpecText(root, one, seen)),
  ].join('\n');
}

/** Every Playwright spec with what it names. */
export function readSpecs(root) {
  return listFiles(root, 'e2e')
    .filter((file) => file.endsWith('.spec.ts'))
    .sort()
    .map((file) => {
      const reads = new Set();
      return { file, text: readSpecText(root, file, reads), reads };
    });
}

/** The component a spec file is called after: the longest name that starts it. */
function findOwner(file, names) {
  const base = posix.basename(file, '.spec.ts').replace(/^(war|docs)-/, '');
  return names
    .filter((name) => base === name || base.startsWith(`${name}-`))
    .sort((a, b) => b.length - a.length)[0];
}

/** The specs that name one of the changed components, by file name, tag or path. */
export function findNamingSpecs(changed, specs, components) {
  if (!changed.length) return [];
  const tags = changed.flatMap((name) => [
    ...(components.get(name) ?? [`war-${name}`]),
  ]);
  const named = new RegExp(
    `(?<![\\w-])(?:${tags.join('|')})(?![a-z0-9-])|(?:components|examples)/(?:${changed.join('|')})(?![a-z0-9-])`,
  );
  const names = [...components.keys()];
  return specs
    .filter(
      ({ file, text }) =>
        changed.includes(findOwner(file, names)) || named.test(text),
    )
    .map(({ file }) => file);
}

/**
 * The changed files nothing can be told about: library code that reaches no component, and
 * files of the browser tests that no spec reads. They ask for the whole suite.
 */
export function findUnmapped(changed, specs, importers, names) {
  return changed.filter((file) => {
    if (file.startsWith('e2e/'))
      return (
        !file.endsWith('.md') &&
        !file.endsWith('.spec.ts') &&
        !specs.some(({ reads }) => reads.has(file))
      );
    if (
      !file.startsWith(`${SOURCE}/`) ||
      NOT_SHIPPED.test(file) ||
      file.endsWith('.md')
    )
      return false;
    return !findChangedComponents([file], importers, names).length;
  });
}

/**
 * The specs to run: what Playwright selects, what names a changed component or reads a changed
 * file, and the specs that load many components. A component that no spec names is covered
 * by those last ones. `isEverything` says to run the suite whole.
 */
export function selectSpecs(root, changed, selected) {
  const components = readComponents(root);
  const names = [...components.keys()];
  const importers = readImporters(root);
  const reached = findChangedComponents(changed, importers, names);
  const specs = readSpecs(root);
  const isWide =
    reached.length > 0 || changed.some((file) => WRAPPER.test(file));
  const readers = specs.filter(({ reads }) =>
    changed.some((file) => reads.has(file)),
  );
  const wide = isWide ? specs.filter(({ file }) => WIDE.test(file)) : [];
  const files = [
    ...new Set([
      ...selected,
      ...findNamingSpecs(reached, specs, components),
      ...[...readers, ...wide].map(({ file }) => file),
    ]),
  ].sort();
  const unmapped = findUnmapped(changed, specs, importers, names);
  const isEverything = unmapped.length > 0 || files.length > specs.length / 2;
  return {
    files,
    components: reached,
    unmapped,
    total: specs.length,
    isEverything,
  };
}
