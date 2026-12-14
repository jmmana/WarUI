import { describe, expect, it, vi } from 'vitest';
import {
  WarDataListHarness,
  WarDataListMockDataSource,
  apiReferenceJson,
  assertKeyboardContract,
  buildVisualMatrix,
  checkDevWarnings,
  createDeprecationNotifier,
  createDeterministicScheduler,
  createDevtoolsHook,
  createFixtures,
  createListError,
  debugLines,
  decodeListPlayground,
  defineDataListConfig,
  diffRatio,
  encodeListPlayground,
  filterApi,
  generateSource,
  getByPath,
  guardItem,
  migrateConfig,
  parseBehaviourSpec,
  planScaffold,
  resolveKey,
  runA11yAudit,
  summarizeMarks,
  testSelector,
  verifiedBadge,
} from './devtools.js';

describe('A14 typing and API tiers', () => {
  it('F01-F03 infers item types and resolves keys and paths', () => {
    const config = defineDataListConfig({
      data: [{ id: 1, user: { name: 'Ada' } }],
      itemKey: 'id',
      sortField: 'user.name',
    });
    expect(resolveKey(config, config.data[0]!)).toBe(1);
    expect(resolveKey({ itemKey: (i: { n: string }) => i.n }, { n: 'x' })).toBe(
      'x',
    );
    expect(getByPath(config.data[0], config.sortField!)).toBe('Ada');
    expect(getByPath(null, 'a.b')).toBeUndefined();
  });
  it('F04 filters tiers and emits JSON', () => {
    expect(filterApi(['deprecated']).map((e) => e.name)).toEqual(['onSelect']);
    expect((JSON.parse(apiReferenceJson()) as { schema: number }).schema).toBe(
      1,
    );
  });
  it('F05 deprecation modes', () => {
    const sink = vi.fn();
    const once = createDeprecationNotifier('once', sink);
    expect(once('onSelect', 'x')).toBe(true);
    expect(once('onSelect', 'x')).toBe(false);
    const always = createDeprecationNotifier('always', sink);
    always('a', 'b');
    always('a', 'b');
    expect(createDeprecationNotifier('off', sink)('a', 'b')).toBe(false);
    expect(sink).toHaveBeenCalledTimes(3);
    expect((sink.mock.calls[0]![0] as { code: string }).code).toBe('WDL-D001');
  });
  it('F06 migrations dry run and apply', () => {
    const cfg = { onSelect: 1, rowKey: 'id' };
    const dry = migrateConfig(cfg, { dryRun: true });
    expect(dry.config).toEqual(cfg);
    expect(dry.report).toHaveLength(2);
    const applied = migrateConfig(cfg, { transform: 'rename-row-key' });
    expect(applied.config).toEqual({ onSelect: 1, itemKey: 'id' });
  });
  it('F07 dev warnings', () => {
    expect(checkDevWarnings({ items: 'x' })).toEqual(['WDL-W002']);
    expect(
      checkDevWarnings({ items: [{ id: 1 }, { id: 1 }], itemKey: 'id' }),
    ).toEqual(['WDL-W001']);
    expect(
      checkDevWarnings({ virtualize: true, selectionMode: 'multiple' }),
    ).toEqual(['WDL-W003', 'WDL-W004']);
    expect(checkDevWarnings({ virtualize: true }, ['WDL-W004'])).toEqual([]);
    expect(checkDevWarnings({ virtualize: true }, false)).toEqual([]);
  });
  it('F08 debug lines per option', () => {
    const info = {
      keys: [1, 2],
      renders: { a: 1 },
      range: [0, 5] as [number, number],
      focus: 2,
    };
    expect(debugLines(info, false)).toEqual([]);
    expect(debugLines(info, true)).toHaveLength(4);
    expect(debugLines(info, { showFocus: true })).toEqual(['focus: 2']);
  });
  it('F09 devtools hook and snapshot', () => {
    const hook = vi.fn();
    const tools = createDevtoolsHook(hook, () => 7);
    tools.emit('select', { id: 1 });
    expect(tools.log[0]).toMatchObject({ type: 'select', at: 7 });
    expect(hook).toHaveBeenCalledOnce();
    expect(tools.restore(tools.snapshot({ a: 1 }))).toEqual({ a: 1 });
    expect(tools.restore('{"schema":2}')).toBeUndefined();
    expect(tools.restore('x')).toBeUndefined();
  });
});

describe('A14 harness and fixtures', () => {
  const make = () => {
    let selected: PropertyKey[] = [];
    let focus: PropertyKey = 1;
    return WarDataListHarness.create({
      getItemKeys: () => [1, 2, 3],
      select: (k) => (selected = [k]),
      pressKey: (k) => {
        if (k === 'ArrowDown') focus = Number(focus) + 1;
      },
      getSelectedKeys: () => selected,
      getFocusedKey: () => focus,
      settled: () => Promise.resolve(),
    });
  };
  it('F10 harness queries and actions', async () => {
    const h = make();
    h.select(2).pressKey('ArrowDown');
    expect(h.getSelectedKeys()).toEqual([2]);
    expect(h.getItemByKey(3)).toBe(3);
    expect(h.getFocusedKey()).toBe(2);
    await h.waitForStable();
    expect(h.getItems()).toHaveLength(3);
  });
  it('F11 deterministic fixtures and mock source', async () => {
    const schema = { id: 'id', n: 'number', t: ['a', 'b'] } as const;
    const a = createFixtures(schema, 5, 3);
    expect(a).toEqual(createFixtures(schema, 5, 3));
    expect(a).not.toEqual(createFixtures(schema, 5, 4));
    const wait = vi.fn(() => Promise.resolve());
    const source = new WarDataListMockDataSource(a, {
      latencyMs: 10,
      failOnPage: 3,
      totalCount: 99,
      wait,
    });
    expect(await source.load(1, 2)).toMatchObject({ total: 99 });
    await expect(source.load(3, 2)).rejects.toThrow('page 3');
    expect(source.calls).toBe(2);
    expect(wait).toHaveBeenCalledTimes(2);
  });
  it('F12 selector contract', () => {
    expect(testSelector({ key: 7, state: 'selected' })).toBe(
      '[data-war-component="data-list"] [data-war-item-key="7"][data-war-state~="selected"]',
    );
    expect(testSelector()).toBe('[data-war-component="data-list"]');
  });
  it('F13 audit and keyboard contract', () => {
    document.body.innerHTML =
      '<ul role="listbox"><li role="option" tabindex="0"></li><li role="option" tabindex="0"></li></ul>';
    const rules = runA11yAudit(document.body).map((f) => f.rule);
    expect(rules).toEqual(['name', 'roving']);
    expect(runA11yAudit(document.createElement('div'))).toHaveLength(1);
    const fails = assertKeyboardContract(make(), {
      steps: [
        { press: 'ArrowDown', expectFocus: 2 },
        { press: 'ArrowDown', expectFocus: 9 },
      ],
    });
    expect(fails).toHaveLength(1);
  });
  it('F14 visual matrix and diff', () => {
    expect(
      buildVisualMatrix({
        themes: ['l', 'd'],
        density: ['c'],
        dir: ['ltr', 'rtl'],
        states: ['default', 'focus'],
        threshold: 0.01,
      }),
    ).toHaveLength(8);
    expect(diffRatio([1, 2, 3, 4], [1, 2, 3, 5], 0.3)).toEqual({
      ratio: 0.25,
      passed: true,
    });
    expect(diffRatio([1], [2], 0.1).passed).toBe(false);
    expect(diffRatio([], [], 0).passed).toBe(true);
  });
  it('F15 deterministic scheduler', () => {
    const s = createDeterministicScheduler();
    const order: number[] = [];
    s.schedule(() => order.push(2), 20);
    s.schedule(() => order.push(1), 10);
    expect(s.flushScheduled(15)).toBe(1);
    expect(s.flushScheduled()).toBe(1);
    expect(order).toEqual([1, 2]);
    expect(s.now()).toBe(20);
  });
});

describe('A14 docs tooling', () => {
  const schema = {
    dense: { type: 'boolean', default: false },
    count: { type: 'number', default: 10 },
    mode: { type: 'choice', default: 'a', options: ['a', 'b'] },
  } as const;
  it('F16 playground URL state round trip', () => {
    const q = encodeListPlayground(
      { dense: true, count: 10, mode: 'b' },
      schema,
    );
    expect(q).toBe('dense=true&mode=b');
    expect(decodeListPlayground(q, schema)).toEqual({
      dense: true,
      count: 10,
      mode: 'b',
    });
    expect(decodeListPlayground('count=x&mode=zzz', schema)).toEqual({
      dense: false,
      count: 10,
      mode: 'a',
    });
  });
  it('F17 source per binding', () => {
    const props = { selectionMode: 'multiple', virtualize: true };
    expect(generateSource('html', props)).toBe(
      '<war-data-list selection-mode="multiple" virtualize></war-data-list>',
    );
    expect(generateSource('react', props)).toContain('virtualize={true}');
    expect(generateSource('vue', props)).toContain(':virtualize="true"');
    expect(generateSource('angular', props)).toContain('[virtualize]="true"');
    expect(generateSource('svelte', props)).toContain(
      'selectionMode="multiple"',
    );
  });
  it('F18 behaviour specs', () => {
    const spec = parseBehaviourSpec(
      'Given a list, when I press Space, then the item is selected',
      't1',
    )!;
    expect(spec).toMatchObject({
      given: 'a list',
      when: 'I press Space',
      then: 'the item is selected',
    });
    expect(parseBehaviourSpec('nonsense')).toBeUndefined();
    const other = parseBehaviourSpec('Given a, when b, then c')!;
    expect(verifiedBadge([spec, other], new Set(['t1']))).toMatchObject({
      verified: 1,
      total: 2,
    });
  });
  it('F19 error codes and boundaries', () => {
    expect(createListError('WDL-E001').message).toMatch(/data source/);
    const onError = vi.fn();
    expect(
      guardItem(
        () => {
          throw new Error('x');
        },
        (e) => e.code,
        onError,
        5,
      ),
    ).toBe('WDL-E002');
    expect((onError.mock.calls[0]![0] as { itemKey: number }).itemKey).toBe(5);
    expect(
      guardItem(
        () => 'ok',
        () => 'no',
        onError,
      ),
    ).toBe('ok');
  });
  it('F20 profiling summary', () => {
    const result = summarizeMarks(
      [
        { name: 'war-datalist:render', duration: 5 },
        { name: 'war-datalist:render', duration: 25 },
        { name: 'other', duration: 99 },
      ],
      { 'war-datalist:render': 16 },
    );
    expect(result.byName['war-datalist:render']).toEqual({
      count: 2,
      total: 30,
      max: 25,
    });
    expect(result.passed).toBe(false);
  });
  it('F21 scaffold plan', () => {
    expect(
      planScaffold({ template: 'basic', binding: 'react', withTests: true }),
    ).toEqual({
      files: [
        'package.json',
        'src/app.tsx',
        'src/data-basic.ts',
        'src/app.test.ts',
      ],
      commands: ['git init', 'pnpm install'],
    });
    expect(
      planScaffold({ template: 'server', binding: 'vue', noGit: true })
        .commands,
    ).toEqual(['pnpm install']);
  });
});
