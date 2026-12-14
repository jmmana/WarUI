import { afterEach, expect, test, vi } from 'vitest';
import * as p from './time-perf.js';

afterEach(() => vi.useRealTimers());

test('F01-F04 modules, budget, dependencies', () => {
  expect(p.timeImportGraph([]).included).toEqual(['core']);
  expect(p.timeImportGraph(['range']).included).toEqual([
    'core',
    'seconds',
    'range',
  ]);
  expect(
    p
      .checkTimeSizeBudget(
        [
          { name: 'core', bytes: 10 },
          { name: 'x', bytes: 5 },
        ],
        { core: 9 },
      )
      .map((r) => r.status),
  ).toEqual(['OVER', 'NO BUDGET']);
  expect(p.timePickerDependencies.dependencies).toEqual([]);
  const target = p.createTimeModularPicker([
    { name: 'a', install: () => undefined },
  ]);
  expect(target.installed).toEqual(['a']);
  expect(() => p.createTimeModularPicker(['nope'])).toThrow();
});

test('F05 formatter cache', () => {
  const c = new p.TimeFormatterCache();
  for (let i = 0; i < 50; i++) c.label(i, 'en-US', 'h12');
  expect(c.created).toBe(1);
  expect(c.label(13 * 60 + 5, 'en-US', 'h12')).toMatch(/1:05\s?PM/);
  c.label(0, 'de-DE', 'h23');
  expect(c.created).toBe(2);
});

test('F06 F07 lazy popup and retention', () => {
  vi.useFakeTimers();
  const mounts: number[] = [];
  const lazy = new p.TimePopupLifecycle({ onPopupMount: () => mounts.push(1) });
  expect(lazy.mounted).toBe(false);
  const small = lazy.nodeCount;
  lazy.open();
  lazy.close();
  lazy.open();
  expect(mounts.length).toBe(1);
  expect(lazy.nodeCount).toBeGreaterThan(small);
  expect(new p.TimePopupLifecycle({ lazyPopup: false }).mounted).toBe(true);
  const d = new p.TimePopupLifecycle({ popupRetention: 'destroy' });
  d.open();
  d.close();
  expect(d.mounted).toBe(false);
  const idle = new p.TimePopupLifecycle({
    popupRetention: 'idle',
    retentionIdleMs: 1000,
  });
  idle.open();
  idle.close();
  expect(idle.mounted).toBe(true);
  vi.advanceTimersByTime(1001);
  expect(idle.mounted).toBe(false);
});

test('F08 F09 virtual window and scroll', () => {
  const w = p.timeVirtualWindow({
    total: 1440,
    slotHeight: 32,
    viewportHeight: 320,
    scrollTop: 32 * 700,
    overscan: 4,
  });
  expect(w.rendered).toBe(18);
  expect(w.height).toBe(1440 * 32);
  expect(p.shouldVirtualizeTimeSlots(1440)).toBe(true);
  expect(p.shouldVirtualizeTimeSlots(24)).toBe(false);
  const base = {
    slotHeight: 32,
    viewportHeight: 320,
    scrollTop: 0,
    total: 1440,
  };
  expect(p.timeScrollOffsetFor(1427, 'center', base)).toBe(1427 * 32 - 144);
  expect(p.timeScrollOffsetFor(1439, 'start', base)).toBe(1440 * 32 - 320);
  expect(p.timeScrollOffsetFor(3, 'nearest', base)).toBe(0);
});

test('F10 disabled index merges and searches', () => {
  const i = new p.TimeDisabledIndex([
    [10, 20],
    [15, 30],
    [100, 110],
  ]);
  expect(i.rangeCount).toBe(2);
  expect(i.isDisabled(25)).toBe(true);
  expect(i.isDisabled(31)).toBe(false);
  expect(i.isDisabled(105)).toBe(true);
});

test('F11 F12 render counter and memoised slots', () => {
  const r = new p.TimeRenderCounter();
  r.hit('a');
  r.hit('a');
  expect(r.get('a')).toBe(2);
  r.reset();
  expect(r.get('a')).toBe(0);
  const m = new p.TimeSlotMemo();
  const key = { step: 15, minTime: '09:00', maxTime: '10:00' };
  expect(m.get(key).length).toBe(5);
  m.get({ ...key });
  expect(m.generations).toBe(1);
  m.get({ ...key, step: 30 });
  expect(m.generations).toBe(2);
});

test('F13 input scheduler modes', () => {
  vi.useFakeTimers();
  const frame = new p.TimeInputScheduler('frame', 0, () => 0);
  for (let i = 0; i < 20; i++) frame.type('x'.repeat(i));
  vi.advanceTimersByTime(20);
  expect(frame.updates).toBe(1);
  const deb = new p.TimeInputScheduler('debounce', 100, () => 0);
  for (let i = 0; i < 20; i++) deb.type('y');
  vi.advanceTimersByTime(150);
  expect(deb.updates).toBe(1);
  const blur = new p.TimeInputScheduler('blur', 0, () => 0);
  blur.type('z');
  expect(blur.updates).toBe(0);
  blur.blur();
  expect(blur.updates).toBe(1);
});

test('F14 F15 layout batching and reserved width', () => {
  const b = new p.TimeLayoutBatcher();
  const order: string[] = [];
  for (let i = 0; i < 5; i++) {
    b.mutate(() => order.push('w'));
    b.measure(() => order.push('r'));
  }
  b.flush();
  expect(b.reflows).toBe(1);
  expect(order.join('')).toBe('rrrrrwwwww');
  expect(p.timeReservedWidthCh('en-US', 'h12')).toBeGreaterThan(
    p.timeReservedWidthCh('en-US', 'h23'),
  );
});

test('F16 F17 F18 static rendering and hydration', () => {
  const a = p.renderTimeStatic({
    value: '14:30',
    locale: 'en-US',
    id: 'a',
    name: 'n',
  });
  expect(a).toBe(
    p.renderTimeStatic({ value: '14:30', locale: 'en-US', id: 'a', name: 'n' }),
  );
  expect(a).toContain('2:30');
  expect(a).not.toContain('listbox');
  const now = () => Date.UTC(2024, 0, 1, 3, 4);
  expect(
    p.timeHydrationSafeNow(
      false,
      { defaultToNow: true, showNowIndicator: true },
      now,
    ),
  ).toEqual({ value: undefined, indicator: false });
  expect(p.timeHydrationSafeNow(true, { defaultToNow: true }, now).value).toBe(
    '03:04',
  );
  const seen: number[] = [];
  const h = new p.TimeHydrationScheduler('interaction', () => seen.push(1));
  expect(h.hydrated).toBe(false);
  h.signal('visible');
  expect(h.hydrated).toBe(false);
  h.signal('interaction');
  h.signal('interaction');
  expect(seen.length).toBe(1);
  expect(new p.TimeHydrationScheduler('eager').hydrated).toBe(true);
});

test('F19 F20 F21 shared resources, diagnostics, benchmarks', () => {
  const s = new p.TimeSharedResources(true);
  const items = Array.from({ length: 300 }, () => ({}));
  items.forEach((i) => s.attach(i));
  expect([s.listeners, s.overlayHosts]).toEqual([3, 1]);
  items.forEach((i) => s.destroy(i));
  expect([s.listeners, s.overlayHosts, s.count]).toEqual([0, 0, 0]);
  const unshared = new p.TimeSharedResources(false);
  [{}, {}].forEach((i) => unshared.attach(i));
  expect(unshared.overlayHosts).toBe(2);
  const d = new p.TimePerfDiagnostics();
  d.inspect({ step: 1, virtualize: false, lazyPopup: false });
  d.inspect({ step: 1, virtualize: false });
  expect(d.emitted.map((x) => x.code)).toEqual([
    'no-virtualize',
    'eager-popup',
  ]);
  expect(
    new p.TimePerfDiagnostics('warn', false).inspect({
      step: 1,
      virtualize: false,
    }),
  ).toBeUndefined();
  let t = 0;
  const r = p.runTimePickerBenchmark(
    { mount: () => (t += 2) },
    ['mount'],
    5,
    () => t,
  );
  expect(r.schema).toBe('war-time-picker-bench/1');
  expect(r.scenarios[0]).toMatchObject({ name: 'mount', iterations: 5 });
});
