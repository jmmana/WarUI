import type { ColumnDef } from '@warlockcode/warui-core';
import {
  bundleReport,
  compareReports,
  defaultBundleModules,
  dependencyStatement,
  importRecipes,
  moduleSizes,
  nearestRecipe,
  type BundleCompression,
  type SizeSet,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const report = bundleReport({ version, bundler: { name, version }, runtimeDependencies: [], modules, recipes: importRecipes, builds });
const { recipe } = nearestRecipe(report, ['core', 'sorting']);`;

// Illustrative fixture builds. A real report is produced in CI by the pinned bundler.
const base: Record<string, number> = {
  core: 18000,
  sorting: 3200,
  filtering: 4100,
  export: 9800,
  selection: 5200,
  editing: 7400,
};
const sizes = (n: number): SizeSet => ({
  none: Math.round(n),
  gzip: Math.round(n * 0.38),
  brotli: Math.round(n * 0.33),
});
function fixture(version: string, scale: number) {
  return bundleReport({
    version,
    bundler: { name: 'fixture-bundler', version: '1.0.0' },
    runtimeDependencies: [],
    modules: defaultBundleModules,
    recipes: importRecipes,
    builds: importRecipes.map((recipe) => {
      const total = recipe.modules.reduce(
        (sum, id) => sum + (base[id] ?? 0) * scale,
        0,
      );
      return {
        recipeId: recipe.id,
        js: sizes(total),
        css: sizes(2400 + recipe.modules.length * 300),
        modules: Object.fromEntries(
          recipe.modules.map((id) => [id, sizes((base[id] ?? 0) * scale)]),
        ),
        output: recipe.modules
          .map((id) => defaultBundleModules.find((m) => m.id === id)?.marker)
          .join(';'),
      };
    }),
  });
}
const current = fixture('1.1.0', 1);
const previous = fixture('1.0.0', 0.94);

interface Row {
  id: string;
  label: string;
  size: number;
  share: number;
  delta: string;
}
const columns: ColumnDef<Row>[] = [
  { id: 'label', header: 'Module', field: 'label' },
  { id: 'size', header: 'Bytes', field: 'size' },
  { id: 'share', header: 'Share %', field: 'share' },
  { id: 'delta', header: 'Change', field: 'delta', sortable: false },
];
const bytes = (n: number) => `${n.toLocaleString('en-US')} B`;
const signed = (n: number) => `${n >= 0 ? '+' : '-'}${bytes(Math.abs(n))}`;

export default {
  featureId: 'GRID-A28-F13',
  title: 'Bundle size and tree-shaking report',
  description:
    'Sizes of prebuilt import recipes with included and excluded modules and a tree-shake check. The data is an illustrative fixture.',
  expectedBehavior:
    'Selecting features picks the exact or nearest precomputed recipe and updates the table. The verification list shows excluded modules absent from the output.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'bundleReport',
      description: 'Builds a validated report from build results.',
    },
    {
      kind: 'Property',
      name: 'importRecipes',
      description: 'Standard import recipes.',
    },
    {
      kind: 'Method',
      name: 'moduleSizes',
      description: 'Sorted per-module sizes.',
    },
    {
      kind: 'Method',
      name: 'sideEffectsFlag',
      description: 'Reads the package sideEffects field.',
    },
    {
      kind: 'Method',
      name: 'treeShakeVerification',
      description: 'Finds excluded module markers in output.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const selected = new Set<string>(['core']);
    let compression: BundleCompression = 'gzip';
    let compare = false;
    const demo = mountGridDemo<Row>(target, {
      label: 'Module sizes',
      data: [],
      columns,
      gridOptions: {
        getRowId: (row: Row) => row.id,
        defaultColDef: { sortable: true },
      },
      selection: 'none',
      editable: [],
      height: 240,
    });
    demo.select(
      'Compression',
      [
        ['none', 'None (minified)'],
        ['gzip', 'gzip'],
        ['brotli', 'brotli'],
      ],
      (value) => {
        compression = value as BundleCompression;
        update();
      },
      'gzip',
    );
    demo.toggle('Compare with previous release', false, (on) => {
      compare = on;
      update();
    });
    const fields = demo.box('Recipe features');
    const fieldset = doc.createElement('fieldset');
    const legend = doc.createElement('legend');
    legend.textContent = 'Features';
    fieldset.append(legend);
    for (const m of defaultBundleModules) {
      const label = doc.createElement('label');
      label.className = 'wgd-field';
      const box = doc.createElement('input');
      box.type = 'checkbox';
      box.checked = m.id === 'core';
      box.disabled = m.id === 'core';
      box.addEventListener('input', () => {
        if (box.checked) selected.add(m.id);
        else selected.delete(m.id);
        update();
      });
      label.append(box, m.label);
      fieldset.append(label);
    }
    fields.append(fieldset);
    const total = demo.output('Bundle total', '', 'Totals');
    const match = demo.output('Recipe match', '', 'Totals');
    const deps = demo.output(
      'Runtime dependencies',
      dependencyStatement(current),
      'Totals',
    );
    void deps;
    const checkBox = demo.box('Tree-shake check');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Tree-shake verification');
    checkBox.append(list);
    const mapBox = demo.box('Treemap');
    const map = doc.createElement('div');
    map.setAttribute('aria-hidden', 'true');
    map.style.display = 'flex';
    map.style.height = '32px';
    map.style.gap = '2px';
    mapBox.append(map);

    function update() {
      const near = nearestRecipe(current, [...selected]);
      const recipe = near.recipe;
      const delta = compare
        ? compareReports(current, previous, recipe.id, compression)
        : undefined;
      let text = `Recipe: ${recipe.label}. JS ${bytes(recipe.js[compression])}, CSS ${bytes(recipe.css[compression])} (reported separately).`;
      if (delta && delta.js.percent !== undefined)
        text += ` Change vs ${previous.version}: ${signed(delta.js.bytes)} (${delta.js.percent}%).`;
      total.value = text;
      match.value = near.exact
        ? `Exact build for ${recipe.label}.`
        : `No exact build for this combination. Showing the nearest recipe "${recipe.label}" (missing: ${near.missing.join(', ') || 'none'}; extra: ${near.extra.join(', ') || 'none'}).`;
      const rows = moduleSizes(current, recipe.id, compression).map((m) => {
        const d = delta?.modules.find((x) => x.id === m.id)?.delta;
        return {
          id: m.id,
          label: m.label,
          size: m.bytes,
          share: m.share,
          delta: d ? `${signed(d.bytes)} (${d.percent ?? 'n/a'}%)` : '—',
        };
      });
      demo.grid.setRows(rows);
      list.replaceChildren();
      for (const id of recipe.excluded) {
        const li = doc.createElement('li');
        const name = defaultBundleModules.find((m) => m.id === id)?.label ?? id;
        li.textContent = `${name}: absent from the output`;
        list.append(li);
      }
      map.replaceChildren();
      for (const r of rows) {
        const cell = doc.createElement('div');
        cell.style.flex = String(Math.max(r.size, 1));
        cell.style.background = 'var(--war-color-primary, #3366cc)';
        cell.title = `${r.label}: ${bytes(r.size)}`;
        map.append(cell);
      }
    }
    update();
  },
} satisfies Example;
