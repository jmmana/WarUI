import { afterEach, expect, test, vi } from 'vitest';
import { make, qa, record } from './pivot-grid-test-kit.js';
import {
  auditStyles,
  builtInThemes,
  defineTheme,
  densitySpecs,
  effectiveMotion,
  effectiveTheme,
  exportDtcg,
  nonTextContrastOk,
  partsFor,
  pivotLayerName,
  pivotParts,
  pivotTokenNames,
  pivotTokens,
  resolveThemeTokens,
  themeNames,
  wrapInLayer,
} from './pivot-theme.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const layout = {
  rows: ['region'],
  columns: ['category'],
  values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
};

/* A13-F01 */
test('F01 tokens are namespaced, resolved per instance and overridable without re-render', async () => {
  expect(pivotTokens.length).toBeGreaterThan(20);
  for (const n of pivotTokenNames)
    expect(n.startsWith('--war-pivot-')).toBe(true);
  const el = await make(layout);
  const spy = vi.spyOn(el, 'requestUpdate');
  expect(el.setToken('--war-pivot-accent', 'Mark')).toBe(true);
  expect(el.setToken('--nope', 'x')).toBe(false);
  expect(spy).not.toHaveBeenCalled();
  const tk = el.getResolvedTokens();
  expect(tk['--war-pivot-accent']).toBe('Mark');
  expect(tk['--war-pivot-radius']).toBe('0');
  expect(Object.keys(tk).length).toBe(pivotTokens.length);
  el.resetTokens();
  expect(el.getResolvedTokens()['--war-pivot-accent']).toBe('Highlight');
  expect(nonTextContrastOk(2.9)).toBe(false);
});

/* A13-F02 */
test('F02 light theme is the default and totals carry distinct parts', async () => {
  const el = await make({ ...layout });
  expect(el.getAttribute('data-war-theme')).toBe('light');
  expect(builtInThemes.light['color-scheme']).toBe('light');
  const parts = el.getStylingContract().present;
  expect(parts).toContain('grand-total-cell');
  expect(partsFor('TD', 'subtotal', null)).toEqual(['cell', 'total-cell']);
});

/* A13-F03 */
test('F03 dark theme sets the dark colour scheme and keeps state', async () => {
  const el = await make({ ...layout, theme: 'dark' });
  expect(el.getAttribute('data-war-theme')).toBe('dark');
  expect(resolveThemeTokens('dark')?.['color-scheme']).toBe('dark');
  const before = qa(el, 'td').length;
  el.setTheme('light');
  expect(qa(el, 'td').length).toBe(before);
});

/* A13-F04 */
test('F04 high-contrast theme widens borders', async () => {
  const el = await make({ ...layout, theme: 'high-contrast' });
  expect(el.style.getPropertyValue('--war-pivot-border-width')).toBe('2px');
  expect(el.getAttribute('data-war-theme')).toBe('high-contrast');
});

/* A13-F05 */
test('F05 runtime switching reports once and auto follows the system', async () => {
  expect(effectiveTheme('auto', true)).toBe('dark');
  expect(effectiveTheme('auto', false)).toBe('light');
  expect(effectiveTheme('auto', true, true)).toBe('high-contrast');
  expect(effectiveTheme('dark', false)).toBe('dark');
  const el = await make(layout);
  const seen = record(el, 'war-theme-change');
  expect(el.setTheme('dark')).toBe('dark');
  el.setTheme('dark');
  expect(seen.length).toBe(1);
  expect(seen[0]?.detail).toMatchObject({ next: 'dark' });
});

/* A13-F06 */
test('F06 density modes change padding tokens and minimum row height', async () => {
  expect(densitySpecs.compact.minRowHeight).toBeLessThan(
    densitySpecs.comfortable.minRowHeight,
  );
  const el = await make({ ...layout, density: 'compact' });
  expect(el.getAttribute('data-density')).toBe('compact');
  expect(el.getDensity()).toEqual({ density: 'compact', minRowHeight: 22 });
  el.density = 'comfortable';
  await el.updateComplete;
  expect(el.getAttribute('data-density')).toBe('comfortable');
});

/* A13-F07 */
test('F07 token overrides are scoped to one instance', async () => {
  const a = await make(layout);
  const b = await make(layout);
  a.setToken('--war-pivot-accent', 'Mark');
  expect(a.getResolvedTokens()['--war-pivot-accent']).toBe('Mark');
  expect(b.getResolvedTokens()['--war-pivot-accent']).toBe('Highlight');
});

/* A13-F08 */
test('F08 totals and grand totals expose hooks and configured classes', async () => {
  const el = await make({
    ...layout,
    styling: { classes: { 'grand-total-cell': 'gt', 'total-cell': 'st' } },
  });
  expect(qa(el, 'td.gt').length).toBeGreaterThan(0);
  expect(qa(el, '[part~="grand-total-cell"]').length).toBeGreaterThan(0);
});

/* A13-F09 */
test('F09 header hooks add classes to column and row headers', async () => {
  const el = await make({
    ...layout,
    styling: { classes: { 'column-header': 'ch', 'row-header': 'rh' } },
  });
  expect(qa(el, 'thead th.ch').length).toBeGreaterThan(0);
  expect(qa(el, 'tbody th.rh').length).toBeGreaterThan(0);
});

/* A13-F10 */
test('F10 level hooks add a part and class per depth', async () => {
  const el = await make({
    rows: ['region', 'category'],
    columns: [],
    values: layout.values,
    defaultExpandDepth: 2,
    styling: { levelClasses: ['lv0', 'lv1'] },
  });
  expect(qa(el, 'tbody th.lv0').length).toBeGreaterThan(0);
  expect(
    el.getStylingContract().present.some((p) => p.startsWith('level-')),
  ).toBe(true);
});

/* A13-F11 */
test('F11 value cells take a class per measure', async () => {
  const el = await make({
    ...layout,
    styling: { measureClasses: { 'revenue (sum)': 'm-rev' } },
  });
  const tds = qa(el, 'td[data-measure]');
  const marked = tds.filter((t) => t.classList.contains('m-rev'));
  expect(marked.length).toBeGreaterThan(0);
});

/* A13-F12 */
test('F12 interactive state tokens are public', async () => {
  for (const n of [
    'focus-ring',
    'hover-surface',
    'selection-surface',
    'drag-surface',
  ])
    expect(pivotTokenNames).toContain(`--war-pivot-${n}`);
  const el = await make(layout);
  el.setToken('--war-pivot-focus-ring', 'Mark');
  expect(el.getResolvedTokens()['--war-pivot-focus-ring']).toBe('Mark');
});

/* A13-F13 */
test('F13 custom themes register over a base and report unknown tokens', async () => {
  const r = defineTheme(
    'brand',
    { '--war-pivot-accent': 'Mark', '--bogus': '1' },
    'dark',
  );
  expect(r.unknown).toEqual(['--bogus']);
  expect(themeNames()).toContain('brand');
  const el = await make({ ...layout, theme: 'brand' });
  expect(el.getEffectiveTheme()).toBe('brand');
  expect(el.style.getPropertyValue('--war-pivot-accent')).toBe('Mark');
  expect(el.style.getPropertyValue('color-scheme')).toBe('');
});

/* A13-F14 */
test('F14 logical properties: the sheet uses inline-start and inline-end only', async () => {
  const { pivotGridStyles } = await import('./pivot-grid-styles.js');
  const css = pivotGridStyles
    .map((s) => (s as { cssText: string }).cssText)
    .join('');
  expect(css).not.toMatch(/(?:padding|margin|border)-(?:left|right)\s*:/);
  expect(css).toContain('padding-inline-start');
});

/* A13-F15 */
test('F15 motion follows reduced-motion unless forced', async () => {
  expect(effectiveMotion('auto', true)).toBe('off');
  expect(effectiveMotion('auto', false)).toBe('on');
  expect(effectiveMotion('on', true)).toBe('on');
  expect(effectiveMotion('off', false)).toBe('off');
  const el = await make({ ...layout, styling: { motion: 'off' } });
  expect(el.getAttribute('data-motion')).toBe('off');
});

/* A13-F16 */
test('F16 print rules collapse the scroller and repeat headers', async () => {
  const { pivotGridStyles } = await import('./pivot-grid-styles.js');
  const css = pivotGridStyles
    .map((s) => (s as { cssText: string }).cssText)
    .join('');
  expect(css).toContain('@media print');
  expect(css).toContain('table-header-group');
});

/* A13-F17 */
test('F17 documented parts exist in the rendered grid', async () => {
  const el = await make(layout);
  const c = el.getStylingContract();
  for (const p of ['cell', 'row-header', 'column-header'])
    expect(c.present).toContain(p);
  for (const p of c.present)
    expect(pivotParts.some((d) => d === p || /^level-\d+$/.test(p))).toBe(true);
});

/* A13-F18 */
test('F18 all styles live in one cascade layer', async () => {
  expect(wrapInLayer('a{}')).toBe(`@layer ${pivotLayerName} {\na{}\n}`);
  const { WarPivotGrid } = await import('./war-pivot-grid.js');
  const sheets = WarPivotGrid.styles as { cssText: string }[];
  expect(sheets.length).toBeGreaterThan(1);
  for (const s of sheets)
    expect(s.cssText.startsWith('@layer war-pivot')).toBe(true);
});

/* A13-F19 */
test('F19 headless mode flags the host and keeps the markup', async () => {
  const el = await make({ ...layout, styling: { unstyled: true } });
  expect(el.hasAttribute('data-unstyled')).toBe(true);
  expect(qa(el, 'table').length).toBe(1);
  el.styling = {};
  await el.updateComplete;
  el.requestUpdate();
  await el.updateComplete;
  expect(el.hasAttribute('data-unstyled')).toBe(false);
});

/* A13-F20 */
test('F20 the rendered tree is CSP safe', async () => {
  const el = await make(layout);
  const a = el.auditStyles();
  expect(a.cspSafe).toBe(true);
  expect(a.inlineStyleAttributes).toBe(0);
  const d = document.createElement('div');
  d.innerHTML = '<p style="x:y"></p><style></style>';
  expect(auditStyles(d).cspSafe).toBe(false);
});

/* A13-F21 */
test('F21 DTCG export covers every token with types and descriptions', async () => {
  const el = await make(layout);
  el.setToken('--war-pivot-radius', '4px');
  const j = el.exportDesignTokens();
  expect(j['radius']?.['radius']?.$value).toBe('4px');
  expect(j['radius']?.['radius']?.$type).toBe('dimension');
  expect(j['motion']?.['motion-easing']?.$type).toBe('cubicBezier');
  const total = Object.values(exportDtcg()).reduce(
    (n, g) => n + Object.keys(g).length,
    0,
  );
  expect(total).toBe(pivotTokens.length);
});
