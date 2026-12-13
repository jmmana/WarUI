import { afterEach, expect, expectTypeOf, test, vi } from 'vitest';
import {
  transferListMake as make,
  transferListWords as words,
} from './transfer-test-kit.js';
import {
  KEYBOARD_CONTRACT,
  TRANSFER_BUDGETS,
  TRANSFER_CONTRACT_CASES,
  TRANSFER_EVENT_NAMES,
  TRANSFER_MIGRATION_MAP,
  WarTransferListPO,
  createMockTransferSource,
  createTransferEventLog,
  decodeTransferState,
  encodeTransferState,
  expectNoTransferA11yViolations,
  getTransferItem,
  getTransferList,
  getTransferState,
  moveAllTransfer,
  moveTransferSelected,
  registerWarTransferCommands,
  runTransferContract,
  runTransferA11y,
  runTransferKeyboardContract,
  searchTransfer,
  selectTransferItems,
  serializeTransferState,
  toHaveInSource,
  toHaveInTarget,
  toHaveSelected,
  transferBenchmark,
  transferFixtures,
  transferItemTo,
  transferKeyboardTable,
  transferMigrate,
  transferPropSchema,
  transferRegressions,
  transferExampleSource,
  transferVisualManifest,
  type TransferChangeEvent,
  type TransferControlProps,
  type TransferHarness,
  type TransferLocatorLike,
  type TransferPageLike,
} from './transfer-testing.js';
import {
  TRANSFER_TEST_ID_PARTS,
  TRANSFER_WARNING_CODES,
  WarTransferList,
} from './war-transfer-list.js';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.replaceChildren();
});
const full = { showSelectAll: true, searchable: true, showMoveAll: true };

test('TRAN-A13-F01 every part carries a unique data-testid and items use encoded keys', async () => {
  const el = await make(full, words);
  const ids = [...(el.shadowRoot?.querySelectorAll('[data-testid]') ?? [])].map(
    (n) => n.getAttribute('data-testid'),
  );
  ids.push(el.getAttribute('data-testid'));
  for (const p of TRANSFER_TEST_ID_PARTS)
    expect(ids).toContain(el.getTestId(p));
  expect(new Set(ids.filter((i) => !i?.includes('-item-'))).size).toBe(
    ids.filter((i) => !i?.includes('-item-')).length,
  );
  expect(el.getTestId('item', 'a b', 'source')).toBe(
    'transfer-source-item-a%20b',
  );
  expect(
    el.shadowRoot?.querySelector('[data-testid="transfer-source-item-read"]'),
  ).not.toBeNull();
});

test('TRAN-A13-F02 prefixes isolate instances and object-form ids override only named parts', async () => {
  const a = await make({ ...full, testIdPrefix: 'a' }, words);
  const b = await make(
    { ...full, testIdPrefix: 'b', testIds: { root: 'custom-root' } },
    words,
  );
  expect(a.getTestId('live')).not.toBe(b.getTestId('live'));
  expect(b.getTestId('root')).toBe('custom-root');
  expect(b.getTestId('live')).toBe('b-live');
  expect(b.getAttribute('data-testid')).toBe('custom-root');
});

test('TRAN-A13-F03 helpers resolve by role and fall back to test ids with a descriptive error', async () => {
  const el = await make({ ...full, 'aria-label': 'perms' }, words);
  el.setAttribute('aria-label', 'perms');
  expect(getTransferList(document.body, 'perms')).toBe(el);
  expect(() => getTransferList(document.body, 'nope')).toThrow(/nope/);
  expect(getTransferItem(el, 'source', 'read').textContent).toContain('read');
  expect(
    getTransferItem(el, 'source', 'read', { byTestId: true }),
  ).toBeTruthy();
  const err = (() => {
    try {
      getTransferItem(el, 'target', 'zzz');
    } catch (e) {
      return (e as Error).message;
    }
    return '';
  })();
  expect(err).toMatch(/target pane/);
  const many = await make(
    {},
    Array.from({ length: 15 }, (_, i) => `n${i}`),
  );
  expect(() => getTransferItem(many, 'source', 'x')).toThrow(/\.\.\./);
});

test('TRAN-A13-F04 actions resolve after the change event and keyboard mode uses key events', async () => {
  const el = await make(full, words);
  await selectTransferItems(el, 'source', ['read', 'write']);
  const d = await moveTransferSelected(el, 'toTarget');
  expect(d.movedKeys).toEqual(['read', 'write']);
  const all = await moveAllTransfer(el, 'toTarget');
  expect(all.movedKeys.length).toBe(3);
  await searchTransfer(el, 'target', 'rea');
  const kb = await make({ transferOnEnter: true }, words);
  const detail = await transferItemTo(kb, 'audit', 'toTarget', {
    mode: 'keyboard',
  });
  expect(detail.movedKeys).toContain('audit');
});

test('TRAN-A13-F05 snapshots are JSON-safe, ordered and drive assertions', async () => {
  const el = await make({ defaultValue: ['write'] }, words);
  await selectTransferItems(el, 'source', ['read']);
  const s = getTransferState(el);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  expect(serializeTransferState(s)).toBe(
    serializeTransferState(getTransferState(el)),
  );
  expect(Object.keys(s)).toEqual(['source', 'target', 'selected']);
  expect(toHaveInTarget(s, ['write']).pass).toBe(true);
  expect(toHaveInSource(s, ['read']).pass).toBe(false);
  expect(toHaveInSource(s, ['read']).message).toMatch(/expected/);
  expect(toHaveSelected(s, 'source', ['read']).pass).toBe(true);
});

test('TRAN-A13-F06 the Playwright page object scopes every locator to the instance', async () => {
  const seen: string[] = [];
  const loc = (prefix: string): TransferLocatorLike => ({
    locator: (s) => loc(`${prefix} ${s}`),
    click: () => void seen.push(`click ${prefix}`),
    fill: (t) => void seen.push(`fill ${prefix} ${t}`),
    allTextContents: () => ['x'],
  });
  const page: TransferPageLike = { locator: (s) => loc(s) };
  const po = new WarTransferListPO(page, { name: 'perms' });
  await po.transfer(['read']);
  await po.search('source', 'r');
  expect(await po.expectTarget()).toEqual(['x']);
  expect(seen.length).toBe(3);
  for (const s of seen)
    expect(s).toContain('war-transfer-list[aria-label="perms"]');
  const byPrefix = new WarTransferListPO(page, { testIdPrefix: 'p' });
  await byPrefix.search('target', 'q');
  expect(seen.at(-1)).toContain('[data-testid="p-root"]');
});

test('TRAN-A13-F07 Cypress commands are opt-in through one call', () => {
  const added: string[] = [];
  expect(added).toEqual([]);
  const names = registerWarTransferCommands({ add: (n) => void added.push(n) });
  expect(added).toEqual(names);
  expect(names).toEqual(['warTransfer']);
});

test('TRAN-A13-F08 the war-transfer rule preset passes in three themes and failures are readable', async () => {
  for (const theme of ['light', 'dark', 'high-contrast']) {
    const el = await make(
      { ...full, theme, sourceLabel: 'Available', targetLabel: 'Chosen' },
      words,
    );
    expect(runTransferA11y(el).filter((v) => v.impact !== 'minor')).toEqual([]);
    expect(() => expectNoTransferA11yViolations(el)).not.toThrow();
  }
  const el = await make({}, words);
  el.shadowRoot?.append(document.createElement('button'));
  expect(() => expectNoTransferA11yViolations(el)).toThrow(/button-name/);
});

test('TRAN-A13-F09 each keyboard contract row has a runner and the docs table derives from it', async () => {
  const results = await runTransferKeyboardContract(() =>
    make({ transferOnEnter: true }, words),
  );
  expect(Object.keys(results)).toEqual(KEYBOARD_CONTRACT.map((r) => r.id));
  for (const r of KEYBOARD_CONTRACT) expect(typeof r.run).toBe('function');
  expect(results['space-select']).toBe(true);
  const table = transferKeyboardTable();
  for (const r of KEYBOARD_CONTRACT) expect(table).toContain(r.action);
});

test('TRAN-A13-F10 test mode removes motion and debounce and keeps ids stable', async () => {
  const a = await make(
    {
      testMode: true,
      animationDuration: 500,
      searchDebounce: 300,
      animation: 'slide',
      idPrefix: 'fixed',
      searchable: true,
    },
    words,
  );
  expect(a.animationDuration).toBe(0);
  expect(a.searchDebounce).toBe(0);
  expect(a.animation).toBe('none');
  const ids = (e: Element): string[] =>
    [...(e.shadowRoot?.querySelectorAll('[id]') ?? [])].map((n) => n.id);
  document.body.replaceChildren();
  const b = await make(
    { testMode: true, idPrefix: 'fixed', searchable: true },
    words,
  );
  expect(ids(b)).toEqual(ids(a));
  expect(ids(b)[0]).toMatch(/^fixed-/);
});

test('TRAN-A13-F11 the visual manifest lists every combination with the capture environment', () => {
  const m = transferVisualManifest();
  expect(m.combos).toHaveLength(3 * 3 * 2);
  expect(new Set(m.combos.map((c) => JSON.stringify(c))).size).toBe(
    m.combos.length,
  );
  expect(m.environment).toMatchObject({ fontsLoaded: true, testMode: true });
  expect(m.environment.viewport.width).toBeGreaterThan(0);
  expect(m.combos.every((c) => c.testMode)).toBe(true);
});

test('TRAN-A13-F12 the contract suite runs every case against the element harness', async () => {
  const events: Array<{ name: string; detail: unknown }> = [];
  let el: WarTransferList | undefined;
  const harness: TransferHarness = {
    async mount(p) {
      el = await make(p, words);
      el.addEventListener('war-change', (e) =>
        events.push({ name: 'change', detail: (e as CustomEvent).detail }),
      );
    },
    async setProps(p) {
      Object.assign(el as WarTransferList, p);
      await el?.updateComplete;
    },
    getEvents: () => events,
    unmount: () => el?.remove(),
  };
  const out = await runTransferContract(harness, words);
  expect(Object.keys(out)).toEqual([...TRANSFER_CONTRACT_CASES]);
  expect(Object.values(out).every(Boolean)).toBe(true);
  expect(document.querySelector('war-transfer-list')).toBeNull();
});

test('TRAN-A13-F13 warnings have codes and urls, repeat once and honour the mode', async () => {
  const seen: Array<{ code: string; url: string }> = [];
  const el = await make(
    {
      transferDirection: 'toTarget',
      onDevWarning: (w: { code: string; url: string }) => seen.push(w),
    },
    words,
  );
  await el.moveKeys(['read'], 'toSource');
  await el.moveKeys(['write'], 'toSource');
  expect(seen).toHaveLength(1);
  expect(seen[0]?.code).toMatch(/^WTL-W\d{3}$/);
  expect(seen[0]?.url).toContain(seen[0]?.code.toLowerCase());
  expect(
    Object.keys(TRANSFER_WARNING_CODES).every((c) => /^WTL-W\d{3}$/.test(c)),
  ).toBe(true);
  const quiet = await make(
    {
      transferDirection: 'toTarget',
      devWarnings: 'silent',
      onDevWarning: (w: unknown) => seen.push(w as never),
    },
    words,
  );
  await quiet.moveKeys(['read'], 'toSource');
  expect(seen).toHaveLength(1);
});

test('TRAN-A13-F14 the event log keeps emission order and filters cover documented events', async () => {
  const el = await make({}, words);
  const inspector = createTransferEventLog(el);
  await el.getApi().moveTo(['read'], 'right');
  el.getApi().select(['write'], { list: 'left' });
  const names = inspector.log.map((l) => l.name);
  expect(names.indexOf('beforetransfer')).toBeLessThan(names.indexOf('change'));
  expect(names).toContain('selectionchange');
  for (const n of names) expect(inspector.filters).toContain(n);
  expect(inspector.filters).toEqual([...TRANSFER_EVENT_NAMES]);
  inspector.stop();
});

test('TRAN-A13-F15 the mock source is seeded, fakeable and fails on demand', async () => {
  expect(createMockTransferSource({ size: 5, seed: 3 }).data).toEqual(
    createMockTransferSource({ size: 5, seed: 3 }).data,
  );
  expect(createMockTransferSource({ size: 5, seed: 4 }).data).not.toEqual(
    createMockTransferSource({ size: 5, seed: 3 }).data,
  );
  vi.useFakeTimers();
  const src = createMockTransferSource({ size: 3, latency: 200, failOn: [1] });
  const first = src.load().catch((e: Error) => e.message);
  await vi.advanceTimersByTimeAsync(200);
  expect(await first).toBe('mock failure');
  const again = src.retry();
  await vi.advanceTimersByTimeAsync(200);
  expect(await again).toHaveLength(3);
  expect(transferFixtures.small()).toHaveLength(5);
  expect(transferFixtures.large()).toHaveLength(10000);
  expect(transferFixtures.unicode().map((x) => x.label)).toContain('İstanbul');
});

test('TRAN-A13-F16 controls cover every public prop and the generated source reproduces the render', async () => {
  const el = await make({}, words);
  const schema = transferPropSchema(el);
  const names = schema.map((s) => s.name);
  for (const p of ['items', 'defaultValue', 'searchable', 'theme', 'testMode'])
    expect(names).toContain(p);
  expect(names.every((n) => !n.startsWith('_'))).toBe(true);
  const html = transferExampleSource('html', {
    searchable: true,
    selectionMode: 'single',
  });
  const host = document.createElement('div');
  host.innerHTML = html;
  const node = host.firstElementChild as WarTransferList;
  expect(node.tagName.toLowerCase()).toBe('war-transfer-list');
  expect(node.hasAttribute('searchable')).toBe(true);
  expect(transferExampleSource('react', { searchable: true })).toBe(
    '<WarTransferList searchable={true} />',
  );
});

test('TRAN-A13-F17 migration maps the core concepts and flags unmapped keys', () => {
  for (const k of [
    'dataSource',
    'targetKeys',
    'rowKey',
    'render',
    'showSearch',
    'disabled',
    'oneWay',
  ])
    expect(TRANSFER_MIGRATION_MAP[k]).toBeTruthy();
  const out = transferMigrate({
    dataSource: [1],
    targetKeys: ['a'],
    listStyle: {},
    mystery: 1,
  });
  expect(out.props).toEqual({ items: [1], value: ['a'] });
  expect(out.notes.map((n) => n.key)).toEqual(['listStyle', 'mystery']);
  expect(out.notes[0]?.code).toBe('WTL-M001');
});

test('TRAN-A13-F18 playground state round-trips through a fragment', async () => {
  const state = {
    props: { searchable: true, theme: 'dark', items: ['a', 'b'] },
    schemaVersion: 1,
  };
  const frag = await encodeTransferState(state);
  expect(frag.startsWith('#s=')).toBe(true);
  expect(frag.slice(3)).not.toMatch(/[+/=]/);
  const back = await decodeTransferState(frag);
  expect(back.s).toEqual(state);
  expect(back.v).toBe(1);
  const f = vi.spyOn(globalThis, 'fetch');
  await decodeTransferState(frag);
  expect(f).not.toHaveBeenCalled();
  await expect(decodeTransferState('nope')).rejects.toThrow();
});

test('TRAN-A13-F19 budgets exist per operation and size and regressions beyond tolerance fail', async () => {
  for (const op of ['render', 'search', 'moveAll'])
    expect(Object.keys(TRANSFER_BUDGETS[op] ?? {}).length).toBeGreaterThan(2);
  const r = await transferBenchmark('render', 100, () => undefined);
  expect(r.ms).toBeLessThan(TRANSFER_BUDGETS['render']?.[100] ?? 0);
  expect(
    performance.getEntriesByName('war-transfer:render:100:start').length,
  ).toBeGreaterThan(0);
  expect(
    transferRegressions({ a: 130, b: 100 }, { a: 100, b: 100 }, 0.2),
  ).toEqual(['a']);
  expect(transferRegressions({ a: 119 }, { a: 100 }, 0.2)).toEqual([]);
});

test('TRAN-A13-F20 payload generics infer and value with defaultValue does not compile', () => {
  const ok: TransferControlProps<string> = { value: ['a'] };
  const ok2: TransferControlProps<string> = { defaultValue: ['a'] };
  // @ts-expect-error value and defaultValue are mutually exclusive
  const bad: TransferControlProps<string> = {
    value: ['a'],
    defaultValue: ['b'],
  };
  expect([ok, ok2, bad]).toHaveLength(3);
  expectTypeOf<
    TransferChangeEvent<{ id: number }>['movedItems']
  >().toEqualTypeOf<Array<{ id: number }>>();
  expectTypeOf<TransferChangeEvent<string>['direction']>().toEqualTypeOf<
    'toTarget' | 'toSource'
  >();
});
