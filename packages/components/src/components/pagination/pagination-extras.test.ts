import { expect, test } from 'vitest';
import { createPaginationController } from './pagination-controller.js';
import * as x from './pagination-extras.js';
import { paginationStyles } from './pagination-styles.js';
import { WarPagination } from './war-pagination.js';

test('guarded router restores the URL on veto without pushing', () => {
  let route = 2;
  const writes: string[] = [];
  let fire = () => {};
  const adapter = {
    read: () => route,
    write: (p: number, m: 'push' | 'replace') => {
      route = p;
      writes.push(`${m}:${p}`);
    },
    subscribe: (l: () => void) => ((fire = l), () => (fire = () => {})),
  };
  let page = 3;
  let allow = false;
  const stop = x.warPaginationGuardRouter(adapter, {
    getPage: () => page,
    guard: () => allow,
    apply: (p) => (page = p),
  });
  fire();
  expect(writes).toEqual(['replace:3']);
  route = 2;
  allow = true;
  fire();
  expect(page).toBe(2);
  stop();
  expect(x.warPaginationRouterConflict(true, true)).toContain('both');
  expect(x.warPaginationRouterConflict(true, false)).toBeUndefined();
});

test('range label, compact and grouping counts', () => {
  expect(
    x.warPaginationRangeLabel(
      (i) => `${i.start}-${i.end}/${i.total}`,
      3,
      25,
      60,
    ),
  ).toBe('51-60/60');
  expect(x.warPaginationForceCompact(300)).toBe(true);
  const g = [
    { name: 'a', rows: 30 },
    { name: 'b', rows: 20, expanded: false },
  ];
  // a: 1 header + 30 rows, b collapsed: 1 header => 32 visible rows.
  expect(x.warPaginationGroupPageCount(g, 'visibleRows', 25)).toBe(2);
  expect(
    x.warPaginationGroupPageCount(
      [g[0]!, { name: 'b', rows: 20, expanded: true }],
      'visibleRows',
      25,
    ),
  ).toBe(3);
  expect(x.warPaginationGroupPageCount(g, 'leafRows', 25)).toBe(2);
  expect(x.warPaginationGroupPageCount(g, 'topLevelGroups', 1)).toBe(2);
  expect(x.warPaginationRootPageCount(95, 10)).toBe(10);
  const s = x.warPaginationExpansionStore();
  expect(s.toggle('n1')).toBe(true);
  expect(s.isOpen('n1')).toBe(true);
  expect(s.toggle('n1')).toBe(false);
});

test('css layer and tailwind helpers', () => {
  expect(
    x.warPaginationUnlayeredRules('@layer war.base { a { b: c } } .x { d: e }'),
  ).toEqual(['.x { d: e }']);
  expect(
    x.warPaginationUnlayeredRules('@layer war.base { a { b: c } }'),
  ).toEqual([]);
  expect(
    x.warPaginationUnlayeredRules(paginationStyles.cssText).length,
  ).toBeGreaterThan(0);
  expect(x.warPaginationTailwindPreset(['--war-space-xs'])).toEqual({
    'space-xs': 'var(--war-space-xs)',
  });
});

test('prop getters', () => {
  const o = {
    page: 2,
    pageCount: 3,
    idPrefix: 'p',
    hrefFor: (n: number) => `?p=${n}`,
    disabledStrategy: 'aria-disabled' as const,
  };
  expect(x.warPaginationGetRootProps(o)['role']).toBe('navigation');
  expect(x.warPaginationGetItemProps(o, 2)['aria-current']).toBe('page');
  expect(x.warPaginationGetItemProps(o, 3)['aria-current']).toBeUndefined();
  expect(x.warPaginationGetItemProps(o, 3)['href']).toBe('?p=3');
  const out = x.warPaginationGetItemProps(o, 4);
  expect(out['aria-disabled']).toBe('true');
  expect(out['href']).toBeUndefined();
  expect(x.warPaginationGetItemProps(o, 1)['id']).toBe('p-item-1');
  expect(x.warPaginationGetStatusProps(o)['role']).toBe('status');
});

test('store follows subscription contract and does not leak', () => {
  const c = createPaginationController({ totalItems: 50 });
  const store = x.warPaginationStore(c);
  let calls = 0;
  const stop = store.subscribe(() => calls++);
  c.setPage(2);
  expect(calls).toBe(1);
  expect(store.getSnapshot().page).toBe(2);
  stop();
  stop();
  expect(store.listenerCount()).toBe(0);
  c.setPage(3);
  expect(calls).toBe(1);
  const seen: number[] = [];
  const off = store.svelte((v) => seen.push(v.page));
  expect(seen).toEqual([3]);
  off();
});

test('hydration, form, slice, budgets, memo, diagnostics', () => {
  const text = x.warPaginationSerializeState({
    page: 2,
    pageSize: 5,
    totalItems: 20,
    idPrefix: '</s>',
  });
  expect(text).not.toContain('<');
  expect(x.warPaginationHydrate(text).idPrefix).toBe('</s>');
  expect(x.warPaginationHydrate('{"page":-4}').page).toBe(1);
  expect(x.warPaginationFormValue('p', 3)).toEqual(['p', '3']);
  expect(x.warPaginationFormValue('p', 3, true)).toBeUndefined();
  expect(x.warPaginationSlice([1, 2, 3, 4, 5], 9, 2)).toEqual({
    items: [5],
    page: 3,
    pageCount: 3,
  });
  expect(
    x
      .warPaginationBudgetReport({ core: 10, wc: 30 }, { core: 12, wc: 20 })
      .map((r) => r.ok),
  ).toEqual([true, false]);
  expect(
    x.warPaginationForbiddenImports(['./bigint.js', './a.js'], [/bigint/]),
  ).toEqual(['./bigint.js']);
  expect(x.warPaginationNodeCount(100)).toBe(x.warPaginationNodeCount(100000));
  const m = x.warPaginationMemoCount();
  m.get(100, 10);
  m.get(100, 10);
  m.get(200, 10);
  expect(m.computations()).toBe(2);
  const l = x.warPaginationLatest((n: number) => n);
  l.set((n) => n * 2);
  expect(l.call(4)).toBe(8);
  const log: string[] = [];
  const d = x.warPaginationDiagnostics((c) => log.push(c));
  d('WP001');
  d('WP001');
  d('WP002');
  expect(log).toEqual(['WP001', 'WP002']);
});

test('docs tooling and migration helpers', () => {
  expect(x.warPaginationNonDefaults({ a: '1', b: '2' }, { a: '1' })).toEqual([
    ['b', '2'],
  ]);
  expect(x.warPaginationApiDrift(['a', 'b'], ['b', 'c'])).toEqual({
    missing: ['a'],
    extra: ['c'],
  });
  expect(
    x.warPaginationBaselineMatrix({ a: ['1', '2'], b: ['x', 'y'] }),
  ).toHaveLength(4);
  expect(x.warPaginationDiffExceeds(5, 100, 0.01)).toBe(true);
  expect(
    x.warPaginationParity({ a: (n) => n, b: (n) => n + 1 }, [
      { input: 1, expected: 1 },
    ]),
  ).toEqual({
    a: { passed: 1, failed: 0 },
    b: { passed: 0, failed: 1 },
  });
  expect(
    x.warPaginationTranslateConfig({ offset: 40, limit: 20, foo: 1 }),
  ).toEqual({
    config: { pageSize: 20, page: 3 },
    unmapped: ['foo'],
  });
  expect(x.warPaginationBehaviourDiff(['a', 'b'], ['b', 'c'])).toEqual({
    added: ['c'],
    removed: ['a'],
  });
});

test('query helpers and harness work on the rendered element', async () => {
  const el = new WarPagination();
  el.setAttribute('total-items', '95');
  document.body.append(el);
  await el.updateComplete;
  const root = el.shadowRoot!;
  const q = x.warPaginationQuery(root);
  expect(q.getCurrentPage()).toBe(1);
  expect(q.getVisibleTokens()).toContain('page');
  expect(q.isDisabled('previous')).toBe(true);
  expect(() => q.clickPage(77)).toThrow(/not currently visible/);
  expect(x.warPaginationAudit(root).length).toBeLessThanOrEqual(1);
  const h = x.createWarPaginationHarness(root, () => el.updateComplete);
  await h.next();
  expect(h.getCurrentPage()).toBe(2);
  await h.goTo(3);
  expect(h.getCurrentPage()).toBe(3);
  expect(h.isPrevDisabled()).toBe(false);
  el.remove();
});
