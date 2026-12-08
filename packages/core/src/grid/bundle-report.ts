import { GridConfigError } from './create-grid.js';

export type BundleCompression = 'none' | 'gzip' | 'brotli';
export const bundleCompressions: readonly BundleCompression[] = [
  'none',
  'gzip',
  'brotli',
];

/** Size in bytes for each compression choice. `none` is the minified size. */
export interface SizeSet {
  readonly none: number;
  readonly gzip: number;
  readonly brotli: number;
}

export interface BundleModule {
  readonly id: string;
  readonly label: string;
  /** Unique string embedded in the module source, searched for in build output. */
  readonly marker: string;
  /** Set to document an unavoidable side effect. Such a module is exempt from absence checks. */
  readonly sideEffects?: string;
}

export interface ImportRecipe {
  readonly id: string;
  readonly label: string;
  /** Ids of the modules the recipe imports. */
  readonly modules: readonly string[];
}

/** One real build of a recipe, produced in CI by the pinned bundler. */
export interface BundleBuild {
  readonly recipeId: string;
  readonly js: SizeSet;
  /** CSS is reported separately from JS. */
  readonly css: SizeSet;
  readonly modules: Readonly<Record<string, SizeSet>>;
  /** Bundle output text. When given, tree-shake verification runs on it. */
  readonly output?: string;
}

export interface BundleReportInput {
  readonly version: string;
  readonly bundler: { readonly name: string; readonly version: string };
  /** Runtime dependencies of the package. Empty means zero. */
  readonly runtimeDependencies: readonly string[];
  readonly modules: readonly BundleModule[];
  readonly recipes: readonly ImportRecipe[];
  readonly builds: readonly BundleBuild[];
}

export interface TreeShakeViolation {
  readonly moduleId: string;
  readonly marker: string;
}

export interface TreeShakeResult {
  readonly ok: boolean;
  /** Excluded module ids that were searched. */
  readonly checked: readonly string[];
  readonly violations: readonly TreeShakeViolation[];
  /** Excluded modules with a documented side effect, which are not searched. */
  readonly exceptions: readonly string[];
}

export interface ReportRecipe {
  readonly id: string;
  readonly label: string;
  readonly included: readonly string[];
  readonly excluded: readonly string[];
  readonly js: SizeSet;
  readonly css: SizeSet;
  readonly sizes: Readonly<Record<string, SizeSet>>;
  readonly verification: TreeShakeResult & { readonly verified: boolean };
}

export interface BundleReport {
  readonly schemaVersion: 1;
  readonly version: string;
  readonly bundler: { readonly name: string; readonly version: string };
  readonly runtimeDependencies: readonly string[];
  readonly modules: readonly BundleModule[];
  readonly recipes: readonly ReportRecipe[];
}

/** Thrown when an excluded module's marker appears in a build output. */
export class TreeShakeError extends Error {
  override name = 'TreeShakeError';

  constructor(
    readonly recipeId: string,
    readonly violations: readonly TreeShakeViolation[],
  ) {
    super(
      `Recipe "${recipeId}" ships excluded modules: ${violations.map((v) => v.moduleId).join(', ')}`,
    );
  }
}

/** Module markers. A marker is a string constant placed in each module. */
export const defaultBundleModules: readonly BundleModule[] = [
  { id: 'core', label: 'Core', marker: '__WARGRID_MODULE_CORE__' },
  { id: 'sorting', label: 'Sorting', marker: '__WARGRID_MODULE_SORTING__' },
  {
    id: 'filtering',
    label: 'Filtering',
    marker: '__WARGRID_MODULE_FILTERING__',
  },
  { id: 'export', label: 'Export', marker: '__WARGRID_MODULE_EXPORT__' },
  {
    id: 'selection',
    label: 'Selection',
    marker: '__WARGRID_MODULE_SELECTION__',
  },
  { id: 'editing', label: 'Editing', marker: '__WARGRID_MODULE_EDITING__' },
];

/** Standard import recipes, from the minimal core to every feature. */
export const importRecipes: readonly ImportRecipe[] = [
  { id: 'core-only', label: 'core only', modules: ['core'] },
  {
    id: 'sorting-filtering',
    label: 'sorting + filtering',
    modules: ['core', 'sorting', 'filtering'],
  },
  {
    id: 'sorting-filtering-export',
    label: 'sorting + filtering + export',
    modules: ['core', 'sorting', 'filtering', 'export'],
  },
  {
    id: 'all',
    label: 'all features',
    modules: ['core', 'sorting', 'filtering', 'export', 'selection', 'editing'],
  },
];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const sizeKeys = ['none', 'gzip', 'brotli'] as const;
const validSizes = (v: unknown): boolean =>
  isRecord(v) &&
  sizeKeys.every(
    (k) => typeof v[k] === 'number' && Number.isFinite(v[k]) && v[k] >= 0,
  );

/**
 * Searches a build output for the markers of every module the recipe excludes.
 * Modules with a documented side effect are listed as exceptions, not searched.
 */
export function treeShakeVerification(
  modules: readonly BundleModule[],
  includedIds: readonly string[],
  output: string,
): TreeShakeResult {
  const included = new Set(includedIds);
  const checked: string[] = [];
  const exceptions: string[] = [];
  const violations: TreeShakeViolation[] = [];
  for (const m of modules) {
    if (included.has(m.id)) continue;
    if (m.sideEffects) {
      exceptions.push(m.id);
      continue;
    }
    checked.push(m.id);
    if (output.includes(m.marker))
      violations.push({ moduleId: m.id, marker: m.marker });
  }
  return { ok: violations.length === 0, checked, violations, exceptions };
}

/** Builds a validated report from real build results. Throws on a tree-shake violation. */
export function bundleReport(input: BundleReportInput): BundleReport {
  if (typeof input?.version !== 'string' || !input.version)
    throw new GridConfigError('version', 'expected a non-empty string');
  if (!input.bundler?.name || !input.bundler.version)
    throw new GridConfigError(
      'bundler',
      'the pinned bundler name and version are required',
    );
  if (!Array.isArray(input.runtimeDependencies))
    throw new GridConfigError('runtimeDependencies', 'expected an array');
  const ids = new Set<string>();
  const markers = new Set<string>();
  input.modules.forEach((m, i) => {
    if (!m?.id || !m.marker)
      throw new GridConfigError(`modules[${i}]`, 'id and marker are required');
    if (ids.has(m.id))
      throw new GridConfigError(`modules[${i}].id`, `duplicate "${m.id}"`);
    if (markers.has(m.marker))
      throw new GridConfigError(
        `modules[${i}].marker`,
        `duplicate "${m.marker}"`,
      );
    ids.add(m.id);
    markers.add(m.marker);
  });
  const builds = new Map(input.builds.map((b) => [b.recipeId, b]));
  const seen = new Set<string>();
  const recipes = input.recipes.map((recipe, i): ReportRecipe => {
    const path = `recipes[${i}]`;
    if (!recipe?.id || seen.has(recipe.id))
      throw new GridConfigError(`${path}.id`, 'expected a unique id');
    seen.add(recipe.id);
    for (const id of recipe.modules)
      if (!ids.has(id))
        throw new GridConfigError(`${path}.modules`, `unknown module "${id}"`);
    const build = builds.get(recipe.id);
    if (!build)
      throw new GridConfigError(path, `no build for recipe "${recipe.id}"`);
    if (!validSizes(build.js) || !validSizes(build.css))
      throw new GridConfigError(
        `builds.${recipe.id}`,
        'expected none, gzip and brotli byte sizes',
      );
    for (const [id, size] of Object.entries(build.modules))
      if (!recipe.modules.includes(id) || !validSizes(size))
        throw new GridConfigError(
          `builds.${recipe.id}.modules.${id}`,
          'expected a size set for an included module',
        );
    const included = input.modules
      .filter((m) => recipe.modules.includes(m.id))
      .map((m) => m.id);
    const excluded = input.modules
      .filter((m) => !recipe.modules.includes(m.id))
      .map((m) => m.id);
    const check =
      build.output === undefined
        ? undefined
        : treeShakeVerification(input.modules, included, build.output);
    if (check && !check.ok)
      throw new TreeShakeError(recipe.id, check.violations);
    return {
      id: recipe.id,
      label: recipe.label,
      included,
      excluded,
      js: { ...build.js },
      css: { ...build.css },
      sizes: Object.fromEntries(
        Object.entries(build.modules).map(([k, v]) => [k, { ...v }]),
      ),
      verification: check
        ? { ...check, verified: true }
        : {
            ok: true,
            checked: [],
            violations: [],
            exceptions: [],
            verified: false,
          },
    };
  });
  return {
    schemaVersion: 1,
    version: input.version,
    bundler: { ...input.bundler },
    runtimeDependencies: (
      input.runtimeDependencies as readonly string[]
    ).slice(),
    modules: input.modules.map((m) => ({ ...m })),
    recipes,
  };
}

/** Validates an untrusted report (for example parsed JSON) against the schema. */
export function validateBundleReport(input: unknown): {
  valid: boolean;
  errors: { path: string; message: string }[];
} {
  const errors: { path: string; message: string }[] = [];
  const bad = (path: string, message: string) => errors.push({ path, message });
  if (!isRecord(input)) {
    bad('report', 'expected an object');
    return { valid: false, errors };
  }
  if (input.schemaVersion !== 1) bad('schemaVersion', 'expected 1');
  if (typeof input.version !== 'string' || !input.version)
    bad('version', 'expected a non-empty string');
  const b = input.bundler;
  if (
    !isRecord(b) ||
    typeof b.name !== 'string' ||
    typeof b.version !== 'string' ||
    !b.name ||
    !b.version
  )
    bad('bundler', 'expected name and version');
  const deps = input.runtimeDependencies;
  if (!Array.isArray(deps) || deps.some((d) => typeof d !== 'string'))
    bad('runtimeDependencies', 'expected an array of strings');
  if (!Array.isArray(input.modules)) bad('modules', 'expected an array');
  else
    input.modules.forEach((m: unknown, i) => {
      if (
        !isRecord(m) ||
        typeof m.id !== 'string' ||
        typeof m.marker !== 'string'
      )
        bad(`modules[${i}]`, 'expected id and marker');
    });
  if (!Array.isArray(input.recipes)) bad('recipes', 'expected an array');
  else
    input.recipes.forEach((r: unknown, i) => {
      const p = `recipes[${i}]`;
      if (!isRecord(r)) return bad(p, 'expected an object');
      if (typeof r.id !== 'string' || !r.id)
        bad(`${p}.id`, 'expected a string');
      for (const key of ['included', 'excluded'])
        if (!Array.isArray(r[key])) bad(`${p}.${key}`, 'expected an array');
      if (!validSizes(r.js)) bad(`${p}.js`, 'expected a size set');
      if (!validSizes(r.css)) bad(`${p}.css`, 'expected a size set');
      if (!isRecord(r.sizes)) bad(`${p}.sizes`, 'expected an object');
      const v = r.verification;
      if (
        !isRecord(v) ||
        typeof v.ok !== 'boolean' ||
        !Array.isArray(v.violations)
      )
        bad(`${p}.verification`, 'expected ok and violations');
    });
  return { valid: errors.length === 0, errors };
}

/** Per-module sizes of a recipe, largest first, with the share of the module total. */
export function moduleSizes(
  report: BundleReport,
  recipeId: string,
  compression: BundleCompression = 'none',
): { id: string; label: string; bytes: number; share: number }[] {
  const recipe = report.recipes.find((r) => r.id === recipeId);
  if (!recipe)
    throw new GridConfigError('recipeId', `unknown recipe "${recipeId}"`);
  const entries = Object.entries(recipe.sizes).map(([id, size]) => ({
    id,
    label: report.modules.find((m) => m.id === id)?.label ?? id,
    bytes: size[compression],
  }));
  const total = entries.reduce((sum, e) => sum + e.bytes, 0);
  return entries
    .sort((a, c) => c.bytes - a.bytes || a.id.localeCompare(c.id))
    .map((e) => ({
      ...e,
      share: total ? Math.round((e.bytes / total) * 1000) / 10 : 0,
    }));
}

/** Finds the precomputed recipe closest to a module selection. */
export function nearestRecipe(
  report: BundleReport,
  moduleIds: readonly string[],
): {
  recipe: ReportRecipe;
  exact: boolean;
  /** Selected modules the recipe does not include. */
  missing: string[];
  /** Recipe modules that were not selected. */
  extra: string[];
} {
  const wanted = new Set(moduleIds);
  let best:
    { recipe: ReportRecipe; missing: string[]; extra: string[] } | undefined;
  for (const recipe of report.recipes) {
    const missing = [...wanted].filter((id) => !recipe.included.includes(id));
    const extra = recipe.included.filter((id) => !wanted.has(id));
    const distance = missing.length + extra.length;
    const current = best ? best.missing.length + best.extra.length : Infinity;
    if (
      distance < current ||
      (distance === current &&
        best &&
        recipe.included.length < best.recipe.included.length)
    )
      best = { recipe, missing, extra };
  }
  if (!best) throw new GridConfigError('recipes', 'the report has no recipes');
  return {
    ...best,
    exact: best.missing.length === 0 && best.extra.length === 0,
  };
}

export interface SizeDelta {
  readonly current: number;
  readonly previous: number;
  readonly bytes: number;
  /** Undefined when the previous size is zero. */
  readonly percent: number | undefined;
}

export function sizeDelta(current: number, previous: number): SizeDelta {
  const bytes = current - previous;
  return {
    current,
    previous,
    bytes,
    percent:
      previous === 0 ? undefined : Math.round((bytes / previous) * 10000) / 100,
  };
}

/** Deltas of one recipe against the previous release, in bytes and percent. */
export function compareReports(
  current: BundleReport,
  previous: BundleReport,
  recipeId: string,
  compression: BundleCompression = 'none',
):
  | {
      js: SizeDelta;
      css: SizeDelta;
      modules: { id: string; delta: SizeDelta }[];
    }
  | undefined {
  const now = current.recipes.find((r) => r.id === recipeId);
  const before = previous.recipes.find((r) => r.id === recipeId);
  if (!now || !before) return undefined;
  const ids = [
    ...new Set([...Object.keys(now.sizes), ...Object.keys(before.sizes)]),
  ];
  return {
    js: sizeDelta(now.js[compression], before.js[compression]),
    css: sizeDelta(now.css[compression], before.css[compression]),
    modules: ids.map((id) => ({
      id,
      delta: sizeDelta(
        now.sizes[id]?.[compression] ?? 0,
        before.sizes[id]?.[compression] ?? 0,
      ),
    })),
  };
}

/** Interprets a package `sideEffects` field: false means unused modules can be dropped. */
export function sideEffectsFlag(pkg: {
  readonly sideEffects?: boolean | readonly string[];
}): { treeShakeable: boolean; exceptions: readonly string[] } {
  const value = pkg.sideEffects;
  if (value === false) return { treeShakeable: true, exceptions: [] };
  if (Array.isArray(value))
    return { treeShakeable: true, exceptions: value as readonly string[] };
  return { treeShakeable: false, exceptions: [] };
}

/** Statement about runtime dependencies for the report. */
export function dependencyStatement(report: BundleReport): string {
  return report.runtimeDependencies.length === 0
    ? 'WarGrid has zero runtime dependencies.'
    : `WarGrid has ${report.runtimeDependencies.length} runtime dependencies: ${report.runtimeDependencies.join(', ')}.`;
}
