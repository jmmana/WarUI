import { afterEach, expect, test, vi } from 'vitest';
import { make, qa, sales } from './pivot-grid-test-kit.js';
import {
  WarPivotGridPage,
  type WarPivotGridLocatorLike,
  adapterBindings,
  buildBugReport,
  clickPivotCell,
  convertLegacyConfig,
  createDeterministicSource,
  createPivotGrid,
  definePivotConfig,
  definePivotGridAs,
  diagnoseConfig,
  exportConfigCode,
  findPivotCell,
  inferFieldTypes,
  inspectBundle,
  isServerEnvironment,
  pivotEventNames,
  pivotGridAction,
  pivotLicenseInfo,
  pivotModules,
  readPivotTable,
  validatePivotConfig,
} from './pivot-dev.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const layout = {
  rows: ['region'],
  columns: ['category'],
  values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
};

/* A14-F01 */
test('F01 createPivotGrid mounts a configured grid in any container', async () => {
  const box = document.createElement('div');
  document.body.append(box);
  const el = createPivotGrid(box, { data: sales(), ...layout });
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  expect(box.querySelector('war-pivot-grid')).toBe(el);
  expect(readPivotTable(el).length).toBeGreaterThan(2);
});

/* A14-F02 */
test('F02 react bindings use onWar events', () => {
  const b = adapterBindings('react', 'cellClick', 'rows');
  expect(b.event).toBe('onCellClick');
  expect(b.import).toContain('warui-react');
});

/* A14-F03 */
test('F03 angular bindings use bracket and parenthesis syntax', () => {
  const b = adapterBindings('angular', 'filter-change', 'rows');
  expect(b.prop).toBe('[rows]');
  expect(b.event).toBe('(war-filter-change)');
});

/* A14-F04 */
test('F04 vue bindings use v-on and kebab props', () => {
  const b = adapterBindings('vue', 'filterChange', 'defaultExpandDepth');
  expect(b.event).toBe('@war-filter-change');
  expect(b.prop).toBe(':default-expand-depth');
});

/* A14-F05 */
test('F05 svelte action applies options and updates', async () => {
  const el = await make(layout);
  const a = pivotGridAction(el, { locale: 'es' });
  expect(el.locale).toBe('es');
  a.update({ locale: 'fr' });
  expect(el.locale).toBe('fr');
  expect(adapterBindings('svelte', 'sortChange', 'rows').event).toBe(
    'on:war-sort-change',
  );
});

/* A14-F06 */
test('F06 the grid is a custom element that can be registered under another tag', () => {
  const ctor = customElements.get('war-pivot-grid')!;
  expect(definePivotGridAs('war-pivot-grid-alt', ctor)).toBe(true);
  expect(definePivotGridAs('war-pivot-grid-alt', ctor)).toBe(false);
  expect(adapterBindings('web-component', 'sortChange', 'rows').event).toBe(
    'war-sort-change',
  );
});

/* A14-F07 */
test('F07 static html carries no handlers and the environment check is false in a browser', async () => {
  const el = await make(layout);
  const html = el.toStaticHtml();
  expect(html.startsWith('<table')).toBe(true);
  expect(html).not.toContain('class=');
  expect(html).not.toContain('data-');
  expect(isServerEnvironment()).toBe(false);
});

/* A14-F08 */
test('F08 typed config is validated against the data fields with suggestions', () => {
  const cfg = definePivotConfig({
    rows: ['region'],
    values: [{ field: 'revnue' }],
  });
  const issues = validatePivotConfig(cfg, ['region', 'revenue']);
  expect(issues[0]?.path).toBe('values[0].field');
  expect(inferFieldTypes([{ a: 1, b: 'x', c: new Date(0) }])).toEqual({
    a: 'number',
    b: 'string',
    c: 'date',
  });
  expect(
    validatePivotConfig({ rows: ['a'], columns: ['a'] }, ['a'])[0]?.message,
  ).toContain('both');
});

/* A14-F09 */
test('F09 every emitted event is in the catalogue and the log records them', async () => {
  const src = Object.values(
    import.meta.glob('./war-pivot-grid.ts', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  )[0] as string;
  const used = [
    ...src.matchAll(/this\.emit(?:<[^>]*>)?\(\s*'([a-z0-9-]+)'/g),
  ].map((m) => m[1]!);
  for (const n of used) expect(pivotEventNames).toContain(n);
  const el = await make(layout);
  expect(el.startEventLog()).toBe(pivotEventNames.length);
  el.setTheme('dark');
  expect(el.getEventLog().map((e) => e.name)).toContain('war-theme-change');
  el.stopEventLog();
  el.setTheme('light');
  expect(
    el.getEventLog().filter((e) => e.name === 'war-theme-change').length,
  ).toBe(1);
});

/* A14-F10 */
test('F10 the handle exposes bound methods', async () => {
  const el = await make(layout);
  const h = el.getHandle();
  expect(h.getResult()).toBe(el.getResult());
  expect(h.setTheme('dark')).toBe('dark');
  expect(h.snapshot()).toContain('|');
});

/* A14-F11 */
test('F11 the bundle inspector drops optional modules that are not imported', () => {
  const sizes = Object.fromEntries(pivotModules.map((m) => [m.id, 100]));
  const r = inspectBundle(['theme'], sizes);
  expect(r.included).toEqual(['theme', 'engine']);
  expect(r.excluded).toContain('export-pdf');
  expect(r.bytes).toBe(200);
});

/* A14-F12 */
test('F12 deterministic source gives stable ids, time and random numbers', async () => {
  const a = createDeterministicSource(7);
  const b = createDeterministicSource(7);
  expect([a.now(), a.id(), a.random()]).toEqual([b.now(), b.id(), b.random()]);
  const e1 = await make({ ...layout, deterministic: true });
  const e2 = await make({ ...layout, deterministic: true });
  expect(e1.toSnapshot()).toBe(e2.toSnapshot());
});

/* A14-F13 */
test('F13 readPivotTable and findPivotCell read the drawn table', async () => {
  const el = await make(layout);
  const t = readPivotTable(el);
  expect(t.flat().some((c) => c === 'North')).toBe(true);
  const cell = findPivotCell(el, 'North', 'Books');
  expect(cell?.textContent?.trim()).toBeTruthy();
  expect(findPivotCell(el, 'Nowhere', 'Books')).toBeUndefined();
});

/* A14-F14 */
test('F14 the page object reads headers and cells through locators', async () => {
  const fake = (texts: string[]): WarPivotGridLocatorLike => {
    const l: WarPivotGridLocatorLike = {
      locator: () => l,
      count: () => Promise.resolve(texts.length),
      allTextContents: () => Promise.resolve(texts),
      click: () => Promise.resolve(),
      first: () => l,
      nth: () => l,
    };
    return l;
  };
  const page = new WarPivotGridPage(fake(['A', 'B']));
  expect(await page.rowHeaders()).toEqual(['A', 'B']);
  expect(await page.cellTexts()).toEqual(['A', 'B']);
  expect(WarPivotGridPage.selectors.cell).toContain('gridcell');
});

/* A14-F15 */
test('F15 clickPivotCell fires the pointer sequence and a click', async () => {
  const el = await make(layout);
  const cell = qa(el, 'td')[0]!;
  const seen: string[] = [];
  for (const t of ['pointerdown', 'mouseup', 'click'])
    cell.addEventListener(t, () => seen.push(t));
  clickPivotCell(cell);
  expect(seen).toEqual(['pointerdown', 'mouseup', 'click']);
});

/* A14-F16 */
test('F16 the playground exports code for every framework', async () => {
  const el = await make(layout);
  expect(el.exportCode('react')).toContain('<WarPivotGrid');
  expect(el.exportCode('vue')).toContain('v-bind');
  expect(el.exportCode()).toContain("createElement('war-pivot-grid')");
  expect(exportConfigCode({ rows: ['a'] }, 'angular')).toContain('[rows]');
});

/* A14-F17 */
test('F17 the API reference lists public members and callApi runs them', async () => {
  const el = await make(layout);
  const api = el.getApiReference();
  expect(api.properties).toContain('rows');
  expect(api.methods).toContain('setTheme');
  expect(api.methods).not.toContain('render');
  expect(api.events).toContain('war-sort-change');
  expect(el.callApi('getEffectiveTheme')).toBe('light');
  expect(() => el.callApi('render')).toThrow();
});

/* A14-F18 */
test('F18 legacy configs convert with notes', () => {
  const r = convertLegacyConfig(
    {
      rows: ['region'],
      cols: ['category'],
      vals: ['revenue'],
      aggregatorName: 'Sum',
    },
    'pivottable',
  );
  expect(r.config).toEqual({
    rows: ['region'],
    columns: ['category'],
    values: [{ field: 'revenue', aggregate: 'sum' }],
  });
  expect(r.notes.join(' ')).toContain('pivottable');
  expect(convertLegacyConfig({ inclusions: {} }).notes.join(' ')).toContain(
    'Filters',
  );
});

/* A14-F19 */
test('F19 diagnostics suggest the closest field and flag sums of text', async () => {
  const d = diagnoseConfig({
    rows: ['regon'],
    values: [{ field: 'name', aggregate: 'sum' }],
    data: [{ region: 'N', name: 'x' }],
  });
  expect(d.map((x) => x.code)).toEqual(['unknown-field', 'sum-of-text']);
  expect(d[0]?.message).toContain('region');
  const el = await make({ ...layout, rows: ['regon'] });
  expect(el.diagnose()[0]?.code).toBe('unknown-field');
});

/* A14-F20 */
test('F20 bug reports redact strings and drop functions', async () => {
  const r = buildBugReport({
    props: { rows: ['a'], cb: () => 1 },
    data: [{ a: 'secret-value', n: 5 }],
  });
  expect(r.config).toEqual({ rows: ['a'] });
  expect(r.sample[0]).toEqual({ a: 'xxxxxxxx', n: 5 });
  const el = await make(layout);
  expect(el.exportBugReport({ redact: false, sample: 2 }).sample.length).toBe(
    2,
  );
});

/* A14-F21 */
test('F21 licence facts and a network-free render', async () => {
  expect(pivotLicenseInfo).toMatchObject({
    license: 'MIT',
    premiumFeatures: false,
    telemetry: false,
  });
  const el = await make(layout);
  expect(el.getLicenseInfo().networkRequests).toBe('none');
  const f = vi.fn();
  globalThis.fetch = f as never;
  expect((await el.verifyNoTelemetry()).requests).toBe(0);
});
