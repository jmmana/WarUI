import { describe, expect, it } from 'vitest';
import {
  bundleReport,
  compareReports,
  defaultBundleModules,
  dependencyStatement,
  importRecipes,
  moduleSizes,
  nearestRecipe,
  sideEffectsFlag,
  sizeDelta,
  TreeShakeError,
  treeShakeVerification,
  validateBundleReport,
  type BundleReportInput,
} from './bundle-report.js';
import { GridConfigError } from './create-grid.js';

const set = (n: number) => ({ none: n, gzip: n / 2, brotli: n / 4 });
const base: Record<string, number> = {
  core: 1000,
  sorting: 200,
  filtering: 300,
  export: 400,
  selection: 100,
  editing: 150,
};

function input(scale = 1, leak?: string): BundleReportInput {
  return {
    version: '1.0.0',
    bundler: { name: 'testbundler', version: '9.9.9' },
    runtimeDependencies: [],
    modules: defaultBundleModules,
    recipes: importRecipes,
    builds: importRecipes.map((r) => ({
      recipeId: r.id,
      js: set(r.modules.reduce((s, m) => s + (base[m] ?? 0) * scale, 0)),
      css: set(50),
      modules: Object.fromEntries(
        r.modules.map((m) => [m, set((base[m] ?? 0) * scale)]),
      ),
      output:
        r.modules
          .map((m) => defaultBundleModules.find((x) => x.id === m)?.marker)
          .join(';') + (r.id === leak ? ';__WARGRID_MODULE_EXPORT__' : ''),
    })),
  };
}

describe('bundle report', () => {
  it('records the pinned bundler and lists included and excluded modules', () => {
    const report = bundleReport(input());
    expect(report.bundler).toEqual({ name: 'testbundler', version: '9.9.9' });
    const r = report.recipes.find((x) => x.id === 'sorting-filtering');
    expect(r?.included).toEqual(['core', 'sorting', 'filtering']);
    expect(r?.excluded).toEqual(['export', 'selection', 'editing']);
    expect(r?.verification.verified).toBe(true);
    expect(validateBundleReport(report).valid).toBe(true);
  });

  it('requires the bundler version', () => {
    expect(() =>
      bundleReport({ ...input(), bundler: { name: 'x', version: '' } }),
    ).toThrow(GridConfigError);
  });

  it('fails when an excluded module marker appears in the output', () => {
    expect(() => bundleReport(input(1, 'core-only'))).toThrow(TreeShakeError);
    const result = treeShakeVerification(
      defaultBundleModules,
      ['core'],
      '__WARGRID_MODULE_CORE__ __WARGRID_MODULE_SORTING__',
    );
    expect(result.ok).toBe(false);
    expect(result.violations.map((v) => v.moduleId)).toEqual(['sorting']);
  });

  it('exempts documented side effects and lists them', () => {
    const modules = defaultBundleModules.map((m) =>
      m.id === 'editing' ? { ...m, sideEffects: 'registers a global' } : m,
    );
    const result = treeShakeVerification(
      modules,
      ['core'],
      '__WARGRID_MODULE_EDITING__',
    );
    expect(result.ok).toBe(true);
    expect(result.exceptions).toEqual(['editing']);
  });

  it('states zero runtime dependencies or lists them', () => {
    expect(dependencyStatement(bundleReport(input()))).toBe(
      'WarGrid has zero runtime dependencies.',
    );
    const withDep = bundleReport({
      ...input(),
      runtimeDependencies: ['left-pad'],
    });
    expect(dependencyStatement(withDep)).toContain('left-pad');
  });

  it('sorts module sizes and reports shares', () => {
    const report = bundleReport(input());
    const sizes = moduleSizes(report, 'sorting-filtering', 'gzip');
    expect(sizes[0]).toMatchObject({ id: 'core', bytes: 500 });
    expect(sizes.reduce((s, e) => s + e.share, 0)).toBeCloseTo(100, 0);
    expect(() => moduleSizes(report, 'nope')).toThrow(GridConfigError);
  });

  it('finds the nearest recipe for a combination that was not built', () => {
    const report = bundleReport(input());
    expect(nearestRecipe(report, ['core', 'sorting', 'filtering']).exact).toBe(
      true,
    );
    const near = nearestRecipe(report, ['core', 'sorting']);
    expect(near.exact).toBe(false);
    expect(near.recipe.id).toBe('core-only');
    expect(near.missing).toEqual(['sorting']);
  });

  it('computes deltas in bytes and percent', () => {
    expect(sizeDelta(110, 100)).toMatchObject({ bytes: 10, percent: 10 });
    expect(sizeDelta(5, 0).percent).toBeUndefined();
    const now = bundleReport(input(1.1));
    const before = bundleReport(input(1));
    const delta = compareReports(now, before, 'core-only');
    expect(delta?.js.bytes).toBeCloseTo(100);
    expect(delta?.js.percent).toBe(10);
    expect(compareReports(now, before, 'missing')).toBeUndefined();
  });

  it('rejects invalid reports', () => {
    const bad = validateBundleReport({ schemaVersion: 2, recipes: [{}] });
    expect(bad.valid).toBe(false);
    expect(bad.errors.map((e) => e.path)).toContain('schemaVersion');
    expect(validateBundleReport(null).valid).toBe(false);
  });

  it('interprets the sideEffects flag', () => {
    expect(sideEffectsFlag({ sideEffects: false }).treeShakeable).toBe(true);
    expect(sideEffectsFlag({ sideEffects: ['./a.css'] }).exceptions).toEqual([
      './a.css',
    ]);
    expect(sideEffectsFlag({}).treeShakeable).toBe(false);
  });
});
