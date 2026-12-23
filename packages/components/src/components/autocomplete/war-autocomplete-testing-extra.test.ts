import './autocomplete-feature-all.js';
import { describe, expect, it } from 'vitest';
import {
  autoCompleteAsyncMockSource,
  autoCompleteExpectSequence,
  autoCompleteMockSourceFor,
  autoCompleteRunLocalSmokeTest,
  autoCompleteRunPerfBenchmark,
  autoCompleteSnapshotMode,
  getAutoCompleteSourceRecorder,
  autoCompleteStaleGuard,
  autoCompleteTestIdCollisions,
  autoCompleteVisualVariants,
} from './autocomplete-testing-extra.js';
import {
  getAutoCompleteDriver,
  autoCompleteDriverPointer,
} from './autocomplete-testing.js';
import { WarAutocomplete } from './war-autocomplete.js';

const cities = [
  { name: 'Berlin', country: 'Germany' },
  { name: 'Bern', country: 'Switzerland' },
  { name: 'Lima', country: 'Chile' },
];

describe('A25 mock sources and recorders', () => {
  it('F09 matchMode, caseSensitive and fields', async () => {
    const contains = autoCompleteMockSourceFor(cities, { fields: ['country'] });
    expect((await contains({ query: 'HIL' })).map((c) => c.name)).toEqual([
      'Lima',
    ]);
    const starts = autoCompleteMockSourceFor(cities, {
      matchMode: 'startsWith',
      fields: ['name'],
    });
    expect((await starts({ query: 'ber' })).map((c) => c.name)).toEqual([
      'Berlin',
      'Bern',
    ]);
    const cs = autoCompleteMockSourceFor(cities, {
      caseSensitive: true,
      fields: ['name'],
    });
    expect(await cs({ query: 'ber' })).toEqual([]);
    expect(await starts({ query: 'ber' })).toEqual(
      await starts({ query: 'ber' }),
    );
  });
  it('F10 failOnQuery, paging and abort', async () => {
    const src = autoCompleteAsyncMockSource(['a1', 'a2', 'a3'], {
      pageSize: 2,
      failOnQuery: ['boom'],
    });
    expect(await src({ query: 'a' })).toEqual({
      items: ['a1', 'a2'],
      total: 3,
      hasMore: true,
    });
    await expect(src({ query: 'boom' })).rejects.toThrow('boom');
    const c = new AbortController();
    const slow = autoCompleteAsyncMockSource(['a'], { latencyMs: 50 })({
      query: 'a',
      signal: c.signal,
    });
    c.abort();
    await expect(slow).rejects.toMatchObject({ name: 'AbortError' });
  });
  it('F12 recorder tracks status, resets and expects calls', async () => {
    const rec = getAutoCompleteSourceRecorder(
      autoCompleteAsyncMockSource(['a'], { failOnQuery: ['x'] }),
    );
    await rec.source({ query: 'a' });
    await rec.source({ query: 'x' }).catch(() => undefined);
    expect(rec.calls.map((c) => c.status)).toEqual(['ok', 'error']);
    rec.expectCalls(2);
    rec.expectCalls(['a', /x/]);
    expect(() => rec.expectCalls(3)).toThrow();
    rec.reset();
    expect(rec.calls).toHaveLength(0);
  });
  it('F23 stale responses are dropped and reported', async () => {
    const dropped: string[] = [];
    const guard = autoCompleteStaleGuard(
      autoCompleteAsyncMockSource(['ab', 'abc'], {
        latencyByQuery: { a: 30, ab: 1 },
      }),
      (q) => dropped.push(q),
    );
    const first = guard({ query: 'a' });
    const second = guard({ query: 'ab' });
    expect(await second).not.toBeNull();
    expect(await first).toBeNull();
    expect(dropped).toEqual(['a']);
  });
  it('F24 expectSequence', () => {
    autoCompleteExpectSequence(
      [{ name: 'open' }, { name: 'input' }, { name: 'change' }],
      ['open', 'change'],
    );
    expect(() =>
      autoCompleteExpectSequence([{ name: 'open' }], ['change']),
    ).toThrow();
  });
  it('F25 perf benchmark compares the median to the budget', async () => {
    let t = 0;
    const r = await autoCompleteRunPerfBenchmark(() => undefined, {
      runs: 3,
      budgetMs: 5,
      now: () => (t += 2),
    });
    expect(r.medianMs).toBe(2);
    expect(r.withinBudget).toBe(true);
    expect(
      (
        await autoCompleteRunPerfBenchmark(() => undefined, {
          budgetMs: 1,
          now: () => (t += 9),
        })
      ).withinBudget,
    ).toBe(false);
  });
  it('F26 collisions, F19 variants, F20 smoke test', () => {
    const host = document.createElement('div');
    host.innerHTML =
      '<i data-testid="a"></i><b data-testid="a"></b><u data-testid="b"></u>';
    expect(autoCompleteTestIdCollisions(host)).toEqual({ a: 2 });
    expect(autoCompleteVisualVariants()).toHaveLength(16);
    expect(
      autoCompleteVisualVariants({
        theme: ['x'],
        density: ['y'],
        dir: ['ltr'],
        zoom: [1],
      }),
    ).toHaveLength(1);
    expect(autoCompleteRunLocalSmokeTest().customElements).toBe(true);
  });
});

describe('A25 element helpers', () => {
  const make = async (): Promise<WarAutocomplete> => {
    const el = new WarAutocomplete();
    el.options = ['Alpha', 'Beta'];
    document.body.append(el);
    await el.updateComplete;
    return el;
  };
  it('F21 hover and tap-outside', async () => {
    const el = await make();
    const d = getAutoCompleteDriver(el);
    await d.type('a');
    await d.waitForOptions();
    const p = autoCompleteDriverPointer(el);
    p.hoverOption('Alpha');
    p.tapOutside();
    expect(() => p.hoverOption('Nope')).toThrow();
  });
  it('F18 snapshot mode freezes styles and time and restores', async () => {
    const el = await make();
    const before = Date.now;
    const restore = autoCompleteSnapshotMode(el, { fixedNow: 5 });
    expect(Date.now()).toBe(5);
    expect(el.shadowRoot!.innerHTML).toContain('caret-color');
    restore();
    expect(Date.now).toBe(before);
  });
});
