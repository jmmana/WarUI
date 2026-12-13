import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
import './war-accordion.js';
import type { WarAccordion } from './war-accordion.js';

async function mount(extra: Partial<WarAccordion> = {}): Promise<WarAccordion> {
  const el = document.createElement(
    'war-accordion-list',
  ) as unknown as WarAccordion;
  el.items = ['intro', 'billing', 'review'].map((value) => ({
    value,
    header: value,
    content: value,
  }));
  Object.assign(el, { testIds: 'always' }, extra);
  document.body.append(el);
  await el.updateComplete;
  await Promise.all(el.getItems().map((item) => item.updateComplete));
  return el;
}
const click = (el: WarAccordion, index: number) =>
  el.getItems()[index]!.shadowRoot!.querySelector<HTMLButtonElement>('button[part=trigger]')!.click();

afterEach(() => {
  document.body.replaceChildren();
});

it('ACCO-A12-F05 inspector lists parts per format, copies selectors and leaves no trace when disabled', async () => {
  const d = await import('./accordion-devtools.js');
  const el = await mount();
  const tid = d.inspectAccordion(el, 'testid');
  expect(tid.filter((e) => e.part === 'trigger')).toHaveLength(3);
  expect(tid.find((e) => e.part === 'trigger')!.selector).toMatch(
    /^\[data-testid=".*trigger.*"\]$/,
  );
  expect(
    d.inspectAccordion(el, 'role').find((e) => e.part === 'trigger')!.selector,
  ).toBe("getByRole('button', { name: 'intro', expanded: false })");
  expect(
    d.inspectAccordion(el, 'css').find((e) => e.part === 'panel')!.selector,
  ).toContain('::part(panel)');
  const copies: string[] = [];
  const inspector = d.createWarTestInspector(el, {
    onSelectorCopy: (c) => copies.push(`${c.part}:${c.selector}`),
  });
  inspector.enable();
  const overlay = document.querySelector('[data-war-inspector]')!;
  expect(overlay.getAttribute('aria-hidden')).toBe('true');
  expect(overlay.hasAttribute('inert')).toBe(true);
  const trigger = tid.find((e) => e.part === 'trigger')!;
  expect(inspector.copy('trigger', trigger.element)).toBeTruthy();
  expect(copies).toHaveLength(1);
  inspector.disable();
  expect(document.querySelector('[data-war-inspector]')).toBeNull();
});

it('ACCO-A12-F09 page object expands, lists and waits through every adapter', async () => {
  const d = await import('./accordion-devtools.js');
  const el = await mount({ testMode: true });
  el.id = 'faq';
  const evaluate = async <A, R>(fn: (a: A) => R | Promise<R>, a: A) => fn(a);
  const drivers = [
    d.playwrightAccordionDriver({ evaluate }),
    d.webdriverAccordionDriver({
      executeScript: (script, arg) =>
        // eslint-disable-next-line @typescript-eslint/no-implied-eval
        Promise.resolve(new Function(script).apply(null, [arg]) as unknown),
    }),
    d.cypressAccordionDriver({ window: () => ({ then: (cb) => cb(window) }) }),
  ];
  for (const driver of drivers) {
    const page = new d.AccordionPage(driver, 'faq');
    expect(await page.itemNames()).toEqual(['intro', 'billing', 'review']);
    await page.item('billing').expand();
    expect(await page.expandedItems()).toEqual(['billing']);
    expect(await page.item('billing').isExpanded()).toBe(true);
    await page.item('billing').collapse();
    expect(await page.expandedItems()).toEqual([]);
    await page.waitIdle();
  }
  await expect(
    new d.AccordionPage(drivers[0]!, 'faq').item('nope').expand(),
  ).rejects.toThrow('not found');
});

it('ACCO-A12-F11 state suite passes, and an injected regression turns tests red with readable errors', async () => {
  const d = await import('./accordion-devtools.js');
  const ok = await d.runAccordionSuite(d.accordionStateSuite);
  expect(ok.filter((r) => !r.pass)).toEqual([]);
  const bad = await d.runAccordionSuite(d.accordionStateSuite, {
    injectRegression: true,
  });
  const failed = bad.filter((r) => !r.pass);
  expect(failed.length).toBeGreaterThan(0);
  expect(failed[0]!.error).toContain('expected');
  const only = await d.runAccordionSuite(d.accordionStateSuite, { group: 'modes' });
  expect(only.every((r) => r.group === 'modes')).toBe(true);
});

it('ACCO-A12-F12 keyboard scenarios move focus as specified in every orientation', async () => {
  const d = await import('./accordion-devtools.js');
  for (const scenario of d.accordionKeyboardScenarios) {
    const results = await d.replayAccordionKeyScenario(scenario);
    expect(
      JSON.stringify(results.filter((r) => !r.pass)),
      scenario.id,
    ).toBe('[]');
  }
  const el = await mount();
  expect(el.loopFocus).toBe(true);
});

it('ACCO-A12-F13 axe audit passes for valid states and flags broken configurations, scanning only the subtree', async () => {
  const d = await import('./accordion-devtools.js');
  const variants: Partial<WarAccordion>[] = [
    {},
    { orientation: 'horizontal' },
    { dir: 'rtl' },
    { defaultValue: 'billing' },
    { headingLevel: 4 },
  ];
  for (const variant of variants) {
    const el = await mount(variant);
    const report = await d.runAxe(el);
    expect(report.violations, JSON.stringify(variant)).toEqual([]);
    expect(report.checked).toBe(3);
    el.remove();
  }
  const el = await mount();
  const trigger = el.getItems()[0]!.shadowRoot!.querySelector('[part=trigger]')!;
  trigger.removeAttribute('aria-expanded');
  trigger.setAttribute('aria-controls', 'nope');
  const report = await d.runAxe(el);
  expect(report.violations.map((v) => v.id)).toEqual(
    expect.arrayContaining(['aria-required-attr', 'aria-valid-attr-value']),
  );
  expect(d.hasBlockingAxeViolation(report)).toBe(true);
  const engine = {
    run: (ctx: Element) =>
      Promise.resolve({
        violations: [{ id: 'x', impact: 'minor', help: 'h', nodes: [{ target: [ctx.localName] }] }],
      }),
  };
  const merged = await d.runAxe(await mount(), engine);
  expect(merged.violations.at(-1)).toMatchObject({ source: 'content', target: 'war-accordion-list' });
});

it('ACCO-A12-F14 accessibility tree is deterministic, excludes hidden panels and icons, and diffs semantic regressions', async () => {
  const d = await import('./accordion-devtools.js');
  const el = await mount({ defaultValue: 'billing' });
  const text = d.serializeAccessibilityTree(d.getAccessibilityTree(el));
  expect(text).toBe(d.serializeAccessibilityTree(d.getAccessibilityTree(el)));
  expect(text).toContain('button "billing" [expanded=true controls=region]');
  expect(text).toContain('button "intro" [expanded=false controls=region]');
  expect(text.match(/region/g)!.length).toBe(4);
  expect(d.toMatchAccessibilitySnapshot(el, text).pass).toBe(true);
  const icon = el.getItems()[0]!.shadowRoot!.querySelector('.indicator')!;
  icon.removeAttribute('aria-hidden');
  icon.textContent = 'chevron-down';
  const broken = d.toMatchAccessibilitySnapshot(el, text);
  expect(broken.pass).toBe(false);
  expect(broken.diff.some((line) => line.startsWith('+') && line.includes('chevron-down'))).toBe(true);
});

it('ACCO-A12-F15 visual matrix covers every combination, variants apply, and pixel diffs enforce the threshold', async () => {
  const d = await import('./accordion-devtools.js');
  const all = d.accordionVisualMatrix();
  expect(new Set(all.map((v) => v.id)).size).toBe(all.length);
  expect(all.length).toBe(3 * 3 * 4 * 2 + 3 * 4 * 2);
  expect(d.accordionVisualMatrix({ theme: 'light', dir: 'rtl' }).every((v) => v.theme === 'light' && v.dir === 'rtl')).toBe(true);
  expect(d.accordionVisualMatrix({ forcedColors: true }).every((v) => v.theme === 'high-contrast')).toBe(true);
  const el = await mount();
  d.applyVisualVariant(el, all.find((v) => v.state === 'expanded' && v.dir === 'rtl')!);
  expect(el.dir).toBe('rtl');
  expect(el.getExpanded()).toEqual(['intro']);
  const a = new Uint8ClampedArray(400).fill(10);
  const b = a.slice();
  expect(d.diffBaseline(a, b)).toMatchObject({ ratio: 0, pass: true });
  b[0] = 200;
  b[4] = 200;
  const diff = d.diffBaseline(a, b);
  expect(diff).toMatchObject({ differing: 2, pass: false });
  expect(d.diffBaseline(a, b, { threshold: 0.05 }).pass).toBe(true);
  expect(d.diffBaseline(a, new Uint8ClampedArray(8)).pass).toBe(false);
});

it('ACCO-A12-F16 support matrix is built from artifacts only, flags stale data, requires issue links and smoke tests pass', async () => {
  const d = await import('./accordion-devtools.js');
  const art = (suite: 'unit' | 'axe', failed = 0, extra = {}) => ({
    browser: 'Firefox', engine: 'firefox' as const, version: '128', suite, passed: 10, failed, date: '2026-12-10', ...extra,
  });
  const m = d.buildSupportMatrix([art('unit'), art('axe', 1)], new Date('2026-12-12'));
  expect(m.stale).toBe(false);
  expect(m.rows[0]!.cells.map((c) => c.label)).toEqual(['Pass', 'No data', 'No data', 'Fail']);
  expect(d.buildSupportMatrix([art('unit')], new Date('2027-01-30')).stale).toBe(true);
  expect(d.buildSupportMatrix([]).stale).toBe(true);
  expect(() => d.buildSupportMatrix([art('unit', 0, { limitation: { note: 'x', issue: 'none' } })])).toThrow('tracked issue');
  const lim = d.buildSupportMatrix([art('unit', 0, { limitation: { note: 'x', issue: 'https://github.com/jmmana/warui/issues/1' } })], new Date('2026-12-11'));
  expect(d.filterSupportMatrix(lim, { limitationsOnly: true })).toHaveLength(1);
  expect(d.filterSupportMatrix(lim, { engine: 'webkit' })).toHaveLength(0);
  expect(d.filterSupportMatrix(lim, { suite: 'unit' })[0]!.cells).toHaveLength(1);
  expect(d.detectBrowser('Mozilla/5.0 Firefox/128.0')).toMatchObject({ engine: 'firefox', version: '128' });
  expect(d.detectBrowser('Mozilla/5.0 Chrome/120.0 Safari/537')).toMatchObject({ engine: 'chromium' });
  expect(d.detectBrowser('curl/8').supported).toBe(false);
  expect((await d.runAccordionSmokeTest()).every((r) => r.pass)).toBe(true);
});

it('ACCO-A12-F17 a tap toggles once, a swipe over 10px never toggles, and target sizes are graded', async () => {
  const d = await import('./accordion-devtools.js');
  const el = await mount({ testMode: true });
  const changes: unknown[] = [];
  el.on('value-change', (e) => changes.push(e.detail.value));
  expect(await d.simulateTouch(el, 'intro')).toBe('tap');
  expect(changes).toHaveLength(1);
  expect(el.getExpanded()).toEqual(['intro']);
  expect(await d.simulateTouch(el, 'billing', { x: 0, y: 40 })).toBe('swipe');
  expect(changes).toHaveLength(1);
  expect(d.classifyPointerGesture({ x: 0, y: 0 }, { x: 6, y: 8 })).toBe('tap');
  expect(d.classifyPointerGesture({ x: 0, y: 0 }, { x: 8, y: 8 })).toBe('swipe');
  const trigger = el.getItems()[0]!.shadowRoot!.querySelector('[part=trigger]')!;
  trigger.getBoundingClientRect = () => ({ width: 300, height: 44 }) as DOMRect;
  el.getItems()[1]!.shadowRoot!.querySelector('[part=trigger]')!.getBoundingClientRect = () => ({ width: 300, height: 30 }) as DOMRect;
  el.getItems()[2]!.shadowRoot!.querySelector('[part=trigger]')!.getBoundingClientRect = () => ({ width: 300, height: 20 }) as DOMRect;
  expect(d.checkTargetSizes(el).map((s) => s.level)).toEqual(['ok', 'warn', 'fail']);
});

it('ACCO-A12-F18 benchmark reports median and p95, checks budgets and regression, and toggling updates one item', async () => {
  const d = await import('./accordion-devtools.js');
  const r = await d.benchmarkAccordion({ items: 10, runs: 3 });
  expect(r.items).toBe(10);
  expect(r.render.p95).toBeGreaterThanOrEqual(r.render.median);
  expect(r.rendersPerToggle).toBe(1);
  expect(r.environment).toHaveProperty('userAgent');
  const slow = { ...r, render: { median: 1000, p95: 1000 } };
  expect(d.checkBenchmark(slow).join()).toContain('exceeds budget');
  expect(d.checkBenchmark({ ...r, render: { median: 111, p95: 111 } }, { render: { median: 100, p95: 100 }, toggle: { median: 99999, p95: 1 }, expandAll: { median: 99999, p95: 1 } }).join()).toContain('regressed');
  expect(d.checkBenchmark({ ...r, environment: { ...r.environment, hidden: true } }).join()).toContain('background tab');
});

it('ACCO-A12-F19 selector manifest versions, lint finds internal classes and the codemod rewrites only deprecated ones', async () => {
  const d = await import('./accordion-devtools.js');
  expect(d.manifestAt('0.1.0').length).toBeLessThan(d.manifestAt('0.2.0').length);
  const diff = d.diffManifests('0.1.0', '0.2.0');
  expect(diff.added).toContain('[data-animating]');
  expect(diff.deprecated).toContain('.war-acc__btn');
  expect(d.WAR_ACCORDION_SELECTOR_MANIFEST.every((e) => !e.deprecated || e.deprecated.removeIn.endsWith('.0.0'))).toBe(true);
  const sample = [
    "await page.click('.war-acc__btn');",
    "page.locator('.war-acc__head').first();",
    "page.locator('.war-acc-secret');",
    "page.locator('.war-card');",
    "page.locator(`[data-testid=\"war-accordion-item\"]`);",
  ].join('\n');
  const findings = d.lintSelectors(sample);
  expect(findings.map((f) => [f.line, f.kind])).toEqual([[1, 'deprecated'], [2, 'deprecated'], [3, 'internal']]);
  expect(findings[0]!.suggestion).toBe('[part="trigger"]');
  const out = d.codemodSelectors(sample);
  expect(out).toContain("click('[part=\"trigger\"]')");
  expect(out).toContain("'[part=\"header\"]'");
  expect(out).toContain("'.war-acc-secret'");
  expect(out).toContain("'.war-card'");
  expect(d.codemodSelectors(out)).toBe(out);
});

it('ACCO-A12-F20 conformance kit passes the real accordion, flags a broken wrapper with hints and reports skips and JUnit', async () => {
  const d = await import('./accordion-devtools.js');
  const good = await d.runConformanceSuite(async () => {
    const el = await mount({ testIds: 'always' });
    el.remove();
    return el;
  });
  expect(JSON.stringify(good.results.filter((r) => r.status === 'fail'))).toBe('[]');
  expect(good.passed).toBe(good.results.length);
  const broken = await d.runConformanceSuite(() => {
    const wrap = document.createElement('div');
    wrap.innerHTML = '<h3><button aria-expanded="false" aria-controls="missing">Faq</button></h3>';
    return wrap;
  });
  const failed = broken.results.filter((r) => r.status === 'fail');
  expect(failed.map((r) => r.id)).toContain('a11y.aria-controls');
  expect(failed[0]!.hint).toBeTruthy();
  const skipped = await d.runConformanceSuite(() => document.createElement('div'), {
    skip: { 'a11y.aria-controls': 'custom region wiring' },
    category: 'a11y',
  });
  expect(skipped.skipped).toBe(1);
  expect(skipped.passed).toBe(0);
  await expect(d.runConformanceSuite(() => document.createElement('div'), { skip: { x: ' ' } })).rejects.toThrow('reason');
  const xml = d.conformanceReportJunit(broken);
  expect(xml).toContain('<failure');
  expect((JSON.parse(d.conformanceReportJson(broken)) as { failed: number }).failed).toBe(failed.length);
});

it('ACCO-A13-F01 quick start builds typed items, clamps the count and toggles on click', async () => {
  const d = await import('./accordion-docs-tools.js');
  const start = d.accordionQuickStart({ count: 3, expanded: 'first' });
  expect(start.items.map((i) => i.header)).toEqual(['Shipping', 'Returns', 'Warranty']);
  expect(start.defaultValue).toBe('shipping');
  expect(start.source).toContain("import type { WarAccordion }");
  expect(d.accordionQuickStart({ language: 'js' }).source).not.toContain('import type');
  expect(d.accordionQuickStart({ count: 99 }).items).toHaveLength(6);
  expect(d.accordionQuickStart({ count: 0 }).items).toHaveLength(1);
  expect(d.accordionQuickStart({ expanded: 'none' }).defaultValue).toBeUndefined();
  expect(d.accordionQuickStart({ count: 4, expanded: 'last' }).defaultValue).toBe('payments');
  const el = await mount({ testMode: true });
  d.applyQuickStart(el, start);
  await el.updateComplete;
  await Promise.all(el.getItems().map((i) => i.updateComplete));
  expect(el.getExpanded()).toEqual(['shipping']);
  el.getItems()[1]!.shadowRoot!.querySelector<HTMLElement>('[part=trigger]')!.click();
  await el.updateComplete;
  expect(el.getExpanded()).toContain('returns');
});

it('ACCO-A13-F02 config panel applies each prop to the live accordion and diffs against defaults', async () => {
  const d = await import('./accordion-docs-tools.js');
  expect(d.accordionConfigDiff({})).toEqual({});
  expect(d.accordionConfigDiff({ multiple: true, headingLevel: 3 })).toEqual({ multiple: true });
  const el = await mount();
  d.applyAccordionConfig(el, { multiple: true, headingLevel: 9, iconPosition: 'end', animated: false });
  await el.updateComplete;
  await Promise.all(el.getItems().map((i) => i.updateComplete));
  expect(el.expandMode).toBe('multiple');
  expect(el.headingLevel).toBe(6);
  expect(el.duration).toBe(0);
  expect(el.getItems().every((i) => i.iconPosition === 'end')).toBe(true);
  d.applyAccordionConfig(el, { disabled: true });
  expect(el.disabledItems).toHaveLength(3);
  d.applyAccordionConfig(el, d.WAR_ACCORDION_CONFIG_DEFAULTS);
  expect(el.disabledItems).toEqual([]);
  expect(el.expandMode).toBe('single');
});

it('ACCO-A13-F03 source regenerates for every framework and the changed-only view drops default props', async () => {
  const d = await import('./accordion-docs-tools.js');
  const full = d.generateAccordionSource('html', {});
  expect(full).toContain('expand-mode="single"');
  expect(full).toContain('heading-level="3"');
  const changed = d.generateAccordionSource('html', { multiple: true }, { onlyChanged: true });
  expect(changed).toContain('expand-mode="multiple"');
  expect(changed).not.toContain('heading-level');
  expect(d.generateAccordionSource('html', {}, { onlyChanged: true }).split('\n')[0]).toBe('<war-accordion-list>');
  expect(d.generateAccordionSource('react', { collapsible: false })).toContain('collapsible={false}');
  expect(d.generateAccordionSource('react', {})).toContain('<WarAccordionItem value="returns"');
  expect(d.generateAccordionSource('vue', { collapsible: false })).toContain(':collapsible="false"');
  expect(d.generateAccordionSource('angular', { headingLevel: 4 })).toContain('heading-level="4"');
  expect(d.generateAccordionSource('html', {}, { items: ['One'] })).toContain('value="one"');
});

it('ACCO-A13-F04 API reference is generated from the class and filters by section and name', async () => {
  const d = await import('./accordion-docs-tools.js');
  const { WarAccordion: Ctor } = await import('./war-accordion.js');
  const rows = d.buildAccordionApiReference(Ctor);
  const names = (s: 'props' | 'methods' | 'events' | 'parts') => d.filterAccordionApi(rows, { section: s }).map((r) => r.name);
  expect(names('props')).toEqual(expect.arrayContaining(['expandMode', 'collapsible', 'loopFocus', 'testMode']));
  expect(names('methods')).toEqual(expect.arrayContaining(['open', 'close', 'toggle', 'expandAll', 'focusItem', 'getExpanded']));
  expect(names('events')).toContain('war-value-change');
  expect(names('parts')).toContain('trigger');
  expect(d.filterAccordionApi(rows, { query: 'EXPAND' }).every((r) => r.name.toLowerCase().includes('expand'))).toBe(true);
  expect(d.filterAccordionApi(rows, { query: 'zzzz' })).toEqual([]);
  expect(d.filterAccordionApi(rows, { showDeprecated: false }).length).toBe(rows.filter((r) => !r.deprecated).length);
});

it('ACCO-A13-F05 every behaviour note is backed by a passing test and a broken build marks it failing', async () => {
  const d = await import('./accordion-docs-tools.js');
  const dev = await import('./accordion-devtools.js');
  const ok = await d.verifyBehaviourNotes(dev.accordionStateSuite, dev.runAccordionSuite);
  expect(ok).toHaveLength(d.accordionBehaviourNotes.length);
  expect(ok.every((n) => n.status === 'verified')).toBe(true);
  const bad = await d.verifyBehaviourNotes(dev.accordionStateSuite, dev.runAccordionSuite, ['single'], { injectRegression: true });
  expect(bad).toHaveLength(1);
  const one = await d.verifyBehaviourNotes(dev.accordionStateSuite, dev.runAccordionSuite, ['multiple']);
  expect(one.map((n) => n.id)).toEqual(['multiple']);
  expect(bad[0]!.status).toBe('failing');
});

it('ACCO-A13-F06 hover cards are built from the JSDoc of the shipped declarations', async () => {
  const d = await import('./accordion-docs-tools.js');
  const dts = `
    /** \`single\` closes the open item when another one opens. */
    expandMode: WarAccordionExpandMode;
    /**
     * Heading level.
     * @deprecated use headingLevel on items
     */
    declare level?: number;
    /** No colon here */
    method(): void;
  `;
  const docs = d.parseDeclarationDocs(dts);
  expect(Object.keys(docs)).toEqual(['expandMode', 'level']);
  expect(docs.expandMode).toMatchObject({ type: 'WarAccordionExpandMode', deprecated: false, optional: false });
  expect(docs.level).toMatchObject({ deprecated: true, optional: true, doc: 'Heading level.' });
  expect(d.hoverText(docs.level!)).toBe('(property) level?: number\nHeading level.\n@deprecated');
});

it('ACCO-A13-F07 event log records typed events in firing order, filters, pauses and clears', async () => {
  const d = await import('./accordion-docs-tools.js');
  const el = await mount({ testMode: true });
  const log = d.createAccordionEventLog(el);
  click(el, 0);
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 30));
  const names = log.entries().map((e) => e.name);
  expect(names).toEqual(expect.arrayContaining(['value-change', 'item-expand']));
  expect(log.entries().map((e) => e.order)).toEqual(log.entries().map((_, i) => i + 1));
  expect(log.entries('value-change')[0]!.detail).toMatchObject({ previousValue: null, source: 'user' });
  const before = log.entries().length;
  log.paused = true;
  click(el, 1);
  await new Promise((r) => setTimeout(r, 30));
  expect(log.entries()).toHaveLength(before);
  log.paused = false;
  log.clear();
  expect(log.entries()).toEqual([]);
  log.dispose();
  click(el, 2);
  await new Promise((r) => setTimeout(r, 30));
  expect(log.entries()).toEqual([]);
});

it('ACCO-A13-F08 methods playground calls the real methods and reports snippet and return value', async () => {
  const d = await import('./accordion-docs-tools.js');
  const el = await mount({ testMode: true, expandMode: 'multiple' });
  const settle2 = async () => {
    await el.updateComplete;
    await Promise.all(el.getItems().map((i) => i.updateComplete));
  };
  expect(d.callAccordionMethod(el, 'expand', 'billing').snippet).toBe("accordion.open('billing')");
  await settle2();
  expect(d.callAccordionMethod(el, 'getExpanded').returned).toEqual(['billing']);
  d.callAccordionMethod(el, 'toggle', 'intro');
  await settle2();
  expect(el.getExpanded()).toEqual(['intro', 'billing']);
  d.callAccordionMethod(el, 'collapseAll');
  await settle2();
  expect(el.getExpanded()).toEqual([]);
  d.callAccordionMethod(el, 'expandAll');
  await settle2();
  expect(el.getExpanded()).toHaveLength(3);
  d.callAccordionMethod(el, 'collapse', 'review');
  await settle2();
  expect(el.getExpanded()).toHaveLength(2);
  expect(d.callAccordionMethod(el, 'focusItem', 'intro').returned).toBeDefined();
  expect(d.callAccordionMethod(el, 'expand', 'ghost').returned).toBeDefined();
});

it('ACCO-A13-F09 props are a discriminated union and mismatches produce compiler-style diagnostics', async () => {
  const d = await import('./accordion-docs-tools.js');
  expectTypeOf<{ multiple: true; value: string[] }>().toExtend<import('./accordion-docs-tools.js').WarAccordionProps>();
  expectTypeOf<{ multiple?: false; value: string }>().toExtend<import('./accordion-docs-tools.js').WarAccordionProps>();
  expectTypeOf<{ multiple: true; value: string }>().not.toExtend<import('./accordion-docs-tools.js').WarAccordionProps>();
  expect(d.diagnoseAccordionProps({ multiple: true, value: ['a'] })).toEqual([]);
  expect(d.diagnoseAccordionProps({ value: 'a' })).toEqual([]);
  expect(d.diagnoseAccordionProps({ multiple: true, value: 'a' })[0]).toMatchObject({ code: 2322, prop: 'value' });
  expect(d.diagnoseAccordionProps({ multiple: false, defaultValue: ['a'] })[0]!.message).toContain("'string[]'");
  expect(d.diagnoseAccordionProps({ multiple: true, value: null })).toEqual([]);
});

it('ACCO-A13-F10 controlled stays read-only without a handler, uncontrolled updates itself, and misuse is reported', async () => {
  const d = await import('./accordion-docs-tools.js');
  const ctrl = await mount({ value: 'intro', testMode: true });
  click(ctrl, 1);
  await ctrl.updateComplete;
  expect(ctrl.getExpanded()).toEqual(['intro']);
  const free = await mount({ testMode: true });
  click(free, 1);
  await free.updateComplete;
  expect(free.getExpanded()).toEqual(['billing']);
  expect(d.analyzeAccordionControl({ hasChangeHandler: true })).toEqual({ mode: 'uncontrolled', warnings: [] });
  expect(d.analyzeAccordionControl({ value: 'a', hasChangeHandler: false }).warnings[0]).toContain('read-only');
  expect(d.analyzeAccordionControl({ value: 'a', defaultValue: 'b', hasChangeHandler: true }).warnings[0]).toContain('defaultValue is ignored');
  expect(d.analyzeAccordionControl({ hasChangeHandler: true, previouslyControlled: true }).warnings[0]).toContain('controlled to uncontrolled');
  expect(d.analyzeAccordionControl({ value: 'a', hasChangeHandler: true, previouslyControlled: false }).warnings[0]).toContain('uncontrolled to controlled');
});

it('ACCO-A13-F11 each misconfiguration yields its stable warning code and a clean config yields none', async () => {
  const d = await import('./accordion-docs-tools.js');
  const clean = { items: [{ value: 'a', header: 'A' }, { value: 'b', header: 'B' }], headingLevel: 3 };
  expect(d.diagnoseAccordionConfig(clean)).toEqual([]);
  const codes = (input: Parameters<typeof d.diagnoseAccordionConfig>[0]) => d.diagnoseAccordionConfig(input).map((w) => w.code);
  expect(codes({ items: [{ value: 'a', header: 'A' }, { value: 'a', header: 'A' }] })).toEqual(['duplicate-id']);
  expect(codes({ items: [{ value: 'a', header: ' ' }] })).toEqual(['missing-header']);
  expect(codes({ ...clean, headingLevel: 9 })).toEqual(['heading-level-range']);
  expect(codes({ items: [{ value: 'a', header: 'A', headerHtml: '<b>x</b><button>y</button>' }] })).toEqual(['interactive-in-header']);
  expect(codes({ items: [{ value: 'a', header: 'A', disabled: true }] })).toEqual(['all-disabled']);
  expect(codes({ ...clean, props: ['multple'], knownProps: ['multiple'] })).toEqual(['unknown-prop']);
  expect(codes({ items: [] })).toEqual([]);
});

it('ACCO-A13-F12 handler receives warnings, silenced codes and production emit nothing, and a throwing handler fails fast', async () => {
  const d = await import('./accordion-docs-tools.js');
  const warnings = d.diagnoseAccordionConfig({ items: [{ value: 'a', header: '' }, { value: 'a', header: 'x' }] });
  expect(warnings.map((w) => w.code)).toEqual(['missing-header', 'duplicate-id']);
  const seen: string[] = [];
  d.configureWarAccordionWarnings({ handler: (w) => seen.push(`${w.level}:${w.code}`) });
  expect(d.reportAccordionWarnings(warnings)).toHaveLength(2);
  expect(seen).toEqual(['warn:missing-header', 'warn:duplicate-id']);
  d.configureWarAccordionWarnings({ handler: (w) => seen.push(w.code), silence: ['duplicate-id'], level: 'error' });
  seen.length = 0;
  expect(d.reportAccordionWarnings(warnings).map((w) => w.level)).toEqual(['error']);
  expect(seen).toEqual(['missing-header']);
  d.configureWarAccordionWarnings({ handler: () => seen.push('x'), production: true });
  expect(d.reportAccordionWarnings(warnings)).toEqual([]);
  d.configureWarAccordionWarnings({ handler: () => { throw new Error('boom'); } });
  expect(() => d.reportAccordionWarnings(warnings)).toThrow('boom');
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  d.resetWarAccordionWarnings();
  d.reportAccordionWarnings(warnings.slice(0, 1));
  expect(spy).toHaveBeenCalledOnce();
  spy.mockRestore();
});

it('ACCO-A13-F13 typed renderers update live while the ARIA attributes stay identical', async () => {
  const d = await import('./accordion-docs-tools.js');
  const data = [
    { value: 'intro', header: 'Inbox', count: 3 },
    { value: 'billing', header: 'Spam', count: 0 },
    { value: 'review', header: 'Sent', count: 12 },
  ];
  const el = await mount({ testMode: true });
  const aria = () => el.getItems().map((i) => i.shadowRoot!.querySelector('[part=trigger]')!.getAttribute('aria-expanded'));
  const before = aria();
  for (const item of el.getItems()) {
    item.renderIndicator = d.accordionIndicatorRenderer('plus-minus');
    item.renderHeader = d.accordionHeaderRenderer(data, (row) => `${row.header} (${row.count})`);
    item.requestUpdate();
  }
  await Promise.all(el.getItems().map((i) => i.updateComplete));
  const root = el.getItems()[2]!.shadowRoot!;
  expect(root.querySelector('.indicator')!.textContent).toContain('+');
  expect(root.querySelector('[part=trigger]')!.textContent).toContain('Sent (12)');
  expect(root.querySelector('.indicator')!.getAttribute('aria-hidden')).toBe('true');
  expect(aria()).toEqual(before);
  expect(d.accordionIndicatorRenderer('none')!({ expanded: true, disabled: false, itemValue: 'a' })).toBe('');
  expect(d.accordionIndicatorRenderer('custom')).toBeUndefined();
  expect(d.accordionIndicatorRenderer('custom', () => 'x')!({ expanded: false, disabled: false, itemValue: 'a' })).toBe('x');
  expect(d.accordionIndicatorRenderer('chevron')!({ expanded: true, disabled: false, itemValue: 'a' })).toBe('▴');
});

it('ACCO-A13-F14 token edits apply instantly, bad values are rejected and reset restores the defaults', async () => {
  const d = await import('./accordion-docs-tools.js');
  const el = await mount();
  const errors = d.applyAccordionTokens(el, {
    '--war-accordion-item-radius': '8px',
    '--war-accordion-duration': '300ms',
    '--war-accordion-accent': 'var(--war-color-accent)',
  });
  expect(errors).toEqual({});
  expect(el.style.getPropertyValue('--war-accordion-item-radius')).toBe('8px');
  const bad = d.applyAccordionTokens(el, { '--war-accordion-item-radius': 'huge', '--war-accordion-duration': '5', '--x': '1' });
  expect(Object.keys(bad)).toEqual(['--war-accordion-item-radius', '--war-accordion-duration', '--x']);
  expect(el.style.getPropertyValue('--war-accordion-item-radius')).toBe('');
  d.applyAccordionTokens(el, {});
  expect(el.style.getPropertyValue('--war-accordion-duration')).toBe('');
  expect(d.validateAccordionToken('--war-accordion-pad-block', '0')).toBeUndefined();
  expect(d.validateAccordionToken('--war-accordion-pad-block', '')).toContain('needs a value');
  expect(d.WAR_ACCORDION_THEME_TOKENS.every((t) => !/#[0-9a-f]{3,6}\b|rgb\(/i.test(t.fallback))).toBe(true);
});

it('ACCO-A13-F15 export round-trips through import in every format and imports reject bad input atomically', async () => {
  const d = await import('./accordion-docs-tools.js');
  const tokens = { '--war-accordion-item-radius': '8px', '--war-accordion-duration': '300ms', '--bogus': '1' };
  const css = d.exportAccordionTokens(tokens, { format: 'css' });
  expect(css).toBe(':root {\n  --war-accordion-duration: 300ms;\n  --war-accordion-item-radius: 8px;\n}\n');
  expect(d.exportAccordionTokens(tokens, { format: 'css', scope: '.brand' }).startsWith('.brand {')).toBe(true);
  expect(d.exportAccordionTokens(tokens, { format: 'ts' })).toContain('export const accordionTheme');
  const json = d.exportAccordionTokens(tokens, { format: 'json' });
  expect(d.importAccordionTokens(json)).toEqual({
    tokens: { '--war-accordion-duration': '300ms', '--war-accordion-item-radius': '8px' },
    errors: [],
  });
  expect(d.importAccordionTokens('nope').errors).toEqual(['Invalid JSON']);
  expect(d.importAccordionTokens('[]').errors[0]).toContain('object');
  const mixed = d.importAccordionTokens('{"--war-accordion-duration":"300ms","--war-accordion-item-radius":"huge"}');
  expect(mixed.tokens).toEqual({});
  expect(mixed.errors).toHaveLength(1);
  expect(d.importAccordionTokens('{"--war-accordion-duration":3}').errors[0]).toContain('string');
});

it('ACCO-A13-F16 the migrated markup behaves like the legacy scenario for single, multiple and initially open', async () => {
  const d = await import('./accordion-docs-tools.js');
  for (const scenario of ['single', 'multiple', 'initial'] as const) {
    const m = d.migrateCollapse(scenario);
    expect(m.mapping.length).toBeGreaterThan(3);
    expect(m.diff.some((l) => l.startsWith('- ')) && m.diff.some((l) => l.startsWith('+ '))).toBe(true);
    const host = document.createElement('div');
    host.innerHTML = m.warui;
    document.body.append(host);
    const el = host.querySelector('war-accordion-list') as unknown as WarAccordion;
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 20));
    el.testMode = true;
    const open = (i: number) => el.getItems()[i]!.shadowRoot!.querySelector<HTMLElement>('[part=trigger]')!.click();
    if (scenario === 'initial') expect(el.getExpanded()).toEqual(['shipping']);
    else expect(el.getExpanded()).toEqual([]);
    open(1);
    await new Promise((r) => setTimeout(r, 20));
    open(2);
    await new Promise((r) => setTimeout(r, 20));
    const expected = scenario === 'multiple' ? ['returns', 'warranty'] : scenario === 'initial' ? ['warranty'] : ['warranty'];
    expect(el.getExpanded().sort()).toEqual(expected.sort());
    expect(m.legacy.includes('data-parent')).toBe(scenario !== 'multiple');
    host.remove();
  }
});

it('ACCO-A13-F17 library mapping covers every compound part and swaps value rows by controlled mode', async () => {
  const d = await import('./accordion-docs-tools.js');
  for (const source of ['headless', 'material'] as const) {
    const rows = d.accordionLibraryMapping(source, false);
    expect(rows.map((r) => r.to)).toEqual(expect.arrayContaining(['multiple', 'collapsible', 'disabled', 'defaultValue']));
    expect(rows.every((r) => r.from && r.to)).toBe(true);
    const controlled = d.accordionLibraryMapping(source, true);
    expect(controlled.some((r) => r.to.includes('war-value-change'))).toBe(true);
    expect(controlled.some((r) => r.to === 'defaultValue')).toBe(false);
  }
  expect(d.accordionLibraryMapping('headless', true)[0]!.from).toContain('Accordion.Item');
  expect(d.accordionLibraryMapping('material', true)[0]!.from).toBe('<Accordion>');
});

it('ACCO-A13-F18 legacy options translate to a working config, unmapped options are listed and bad input is rejected', async () => {
  const d = await import('./accordion-docs-tools.js');
  const t = d.translateLegacyAccordionOptions({
    allowMultiple: true,
    allowToggle: false,
    openIndex: [0, 2],
    items: [{ id: 'a', title: 'A', body: 'x' }, { title: 'B', body: 'y' }, { id: 'c', title: 'C', body: 'z' }],
    heightStyle: 'content',
    animate: 200,
  });
  expect(t.errors).toEqual([]);
  expect(t.unmapped).toEqual(['heightStyle', 'animate']);
  expect(t.config).toMatchObject({ expandMode: 'multiple', collapsible: false, defaultValue: ['a', 'c'] });
  const el = await mount({ testMode: true, expandMode: t.config.expandMode!, collapsible: t.config.collapsible!, items: t.config.items! });
  el.defaultValue = t.config.defaultValue!;
  await el.updateComplete;
  expect(el.items).toHaveLength(3);
  expect(d.translateLegacyAccordionOptions({ openIndex: 1, items: [{ id: 'a' }, { id: 'b' }] }).config.defaultValue).toBe('b');
  expect(d.translateLegacyAccordionOptions({ items: 'x' }).errors).toEqual(['items must be an array']);
  expect(d.translateLegacyAccordionOptions(null).errors).toEqual(['Options must be an object']);
  expect(d.translateLegacyAccordionOptions({}).config).toEqual({});
});

it('ACCO-A13-F19 manifest is generated from the class and templates are checked per framework with suggestions', async () => {
  const d = await import('./accordion-docs-tools.js');
  const { WarAccordion: Ctor } = await import('./war-accordion.js');
  const manifest = d.buildCustomElementsManifest(Ctor);
  const decl = manifest.modules[0]!.declarations[0]!;
  expect(decl.tagName).toBe('war-accordion-list');
  expect(decl.attributes.map((a) => a.name)).toEqual(expect.arrayContaining(['expand-mode', 'heading-level', 'test-mode']));
  expect(d.checkAccordionTemplate('html', '<war-accordion-list expand-mode="single"></war-accordion-list>', manifest)).toEqual([]);
  const typo = d.checkAccordionTemplate('html', '<war-accordion-list expand-moed="single"></war-accordion-list>', manifest);
  expect(typo).toEqual([{ message: 'Unknown attribute expand-moed', token: 'expand-moed', suggestion: 'expand-mode' }]);
  const evt = d.checkAccordionTemplate('vue', '<WarAccordionList @value-chnge="x" :collapsible="true"></WarAccordionList>', manifest);
  expect(evt[0]).toMatchObject({ message: 'Unknown event @value-chnge', suggestion: 'war-value-change' });
  expect(d.checkAccordionTemplate('react', '<WarAccordionList expandMode="single" />'.replace(' />', '>'), manifest)).toEqual([]);
  expect(d.checkAccordionTemplate('angular', '<div></div>', manifest)[0]!.message).toContain('No <war-accordion-list-angular>');
});

it('ACCO-A13-F20 interacting produces zero requests and writes, the monitor detects real ones, and the hook stays local', async () => {
  const d = await import('./accordion-docs-tools.js');
  const monitor = d.createTelemetryMonitor();
  const el = await mount({ testMode: true });
  click(el, 0);
  click(el, 1);
  await new Promise((r) => setTimeout(r, 30));
  expect(monitor.counters()).toEqual({ network: 0, storage: 0, beacons: 0, cookies: 0 });
  const seen: unknown[] = [];
  const off = d.attachAccordionInstrumentation(el, (i) => seen.push(i.type));
  click(el, 2);
  await new Promise((r) => setTimeout(r, 30));
  expect(seen).toEqual(['value-change']);
  expect(monitor.counters().network).toBe(0);
  localStorage.setItem('probe', '1');
  document.cookie = 'probe=1';
  expect(monitor.counters().storage).toBe(1);
  expect(monitor.counters().cookies).toBe(1);
  monitor.reset();
  expect(monitor.counters().storage).toBe(0);
  off();
  click(el, 0);
  await new Promise((r) => setTimeout(r, 30));
  expect(seen).toHaveLength(1);
  monitor.stop();
  localStorage.setItem('probe', '2');
  expect(monitor.counters().storage).toBe(0);
});

it('ACCO-A13-F21 the offline project is pinned, honours options and the zip is a valid, reproducible archive', async () => {
  const d = await import('./accordion-docs-tools.js');
  const base = d.buildExampleProject({ framework: 'react', version: '1.2.3' });
  expect(JSON.parse(base['package.json']!)).toMatchObject({ dependencies: { '@warlockcode/warui': '1.2.3', '@warlockcode/warui-react': '1.2.3' } });
  expect(Object.keys(base)).not.toContain('theme.css');
  expect(Object.keys(base)).not.toContain('accordion.test.ts');
  const full = d.buildExampleProject({ framework: 'html', version: '1.2.3', theme: { '--war-accordion-item-radius': '8px' }, includeTest: true, config: { multiple: true } });
  expect(full['theme.css']).toContain('--war-accordion-item-radius: 8px');
  expect(full['accordion.test.ts']).toContain("getExpanded()");
  expect(full['index.html']).toContain('expand-mode="multiple"');
  expect(d.crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  const zip = d.createZip(full);
  expect(Array.from(zip.slice(0, 4))).toEqual([0x50, 0x4b, 3, 4]);
  const view = new DataView(zip.buffer);
  const endAt = zip.length - 22;
  expect(view.getUint32(endAt, true)).toBe(0x06054b50);
  expect(view.getUint16(endAt + 10, true)).toBe(Object.keys(full).length);
  const centralAt = view.getUint32(endAt + 16, true);
  expect(view.getUint32(centralAt, true)).toBe(0x02014b50);
  expect(d.createZip(full)).toEqual(zip);
});
