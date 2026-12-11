import { expect, test } from 'vitest';
import * as p from './performance.js';

test('lazy mount and destroy on close', () => {
  let destroyed = 0;
  const m = new p.LazyMount(
    () => ({}),
    true,
    () => destroyed++,
  );
  expect(m.mounted).toBe(false);
  m.open();
  m.open();
  expect(m.created).toBe(1);
  m.close();
  expect([m.mounted, destroyed]).toEqual([false, 1]);
});
test('perf recorder, memo, regions, keys', () => {
  const marks: string[] = [];
  const r = p.createPerfRecorder('dp', {
    mark: (n) => marks.push(n),
    measure: () => 5,
  });
  r.mark('open');
  expect(r.finish()).toEqual({ firstPaint: 5, interactive: 5 });
  const memo = p.createCellMemo((k) => k.length);
  memo.get('2024-03');
  memo.get('2024-03');
  memo.get('2024-04');
  expect(memo.stats).toEqual({ hits: 1, misses: 2 });
  expect(
    p.regionsToRender(
      { month: 'a', value: null, open: true },
      { month: 'b', value: null, open: true },
    ),
  ).toEqual(['header', 'grid']);
  expect(
    p.reuseCount(
      [p.cellKey(0, 0), p.cellKey(0, 1)],
      [p.cellKey(0, 1), p.cellKey(1, 0)],
    ),
  ).toEqual({ reused: 1, created: 1 });
});
test('virtualization', () => {
  const w = p.virtualWindow(201, 32, 3200, 320, 2);
  expect(w).toEqual({ start: 98, end: 112, offset: 3136, count: 14 });
  expect(p.virtualWindow(10, 32, 0, 320, 0).end).toBe(10);
  expect(p.scrollToYear(2000, 1900, 32, 320)).toBe(3056);
});
test('abortable loader and prefetch and locale loader', async () => {
  const loader = p.createAbortableLoader(
    (m, signal) =>
      new Promise<string>((res, rej) => {
        signal.addEventListener('abort', () => rej(new Error('abort')));
        setTimeout(() => res(m), m === 'slow' ? 20 : 1);
      }),
  );
  const [a, b] = await Promise.all([
    loader.navigate('slow'),
    loader.navigate('fast'),
  ]);
  expect([a, b?.month]).toEqual([null, 'fast']);
  expect(await p.prefetchAdjacent('2024-01', 1, async () => 1)).toEqual([
    '2023-12',
    '2024-02',
  ]);
  let loads = 0;
  const l = p.createLocaleLoader(async () => {
    loads++;
    return 1;
  });
  await Promise.all([l.load('es'), l.load('es')]);
  expect(loads).toBe(1);
});
test('budgets, styles, popup group, defer, preload, animation, leaks, bench', async () => {
  expect(
    p.checkDependencies({ dependencies: { lit: '3', luxon: '1' } }),
  ).toEqual(['luxon']);
  expect(
    p.checkBudget(
      { core: { gzip: 11, brotli: 9 } },
      { core: { gzip: 10, brotli: 10 } },
    ),
  ).toEqual(['core']);
  expect(p.styleEntries(['range', 'x'])).toEqual(['core', 'range']);
  const g = p.createPopupGroup<string>();
  g.open('a');
  g.open('b');
  expect([g.target, g.popupCount]).toEqual(['b', 1]);
  let n = 0;
  const d = p.createDeferredCalendar(async () => ++n);
  await d.load();
  await d.load();
  expect(n).toBe(1);
  expect(p.schedulePreload('none', () => undefined, {})).toBe('skipped');
  expect(
    p.schedulePreload('visible', () => undefined, { visible: false }),
  ).toBe('waiting');
  expect(p.resolveAnimation('auto', true).enabled).toBe(false);
  expect(p.resolveAnimation('auto', false).properties).toEqual([
    'transform',
    'opacity',
  ]);
  expect(
    p.leakLoop(5, (dd) => {
      dd.add(() => undefined);
      dd.add(() => undefined);
    }),
  ).toEqual([0, 0, 0, 0, 0]);
  expect(
    p.manyPickersBenchmark(
      10,
      () => undefined,
      (() => {
        let t = 0;
        return () => (t += 5);
      })(),
    ).mountMs,
  ).toBe(5);
  expect(
    p.compareToBaseline({ open: 130, nav: 10 }, { open: 100, nav: 10 }),
  ).toEqual(['open']);
});
