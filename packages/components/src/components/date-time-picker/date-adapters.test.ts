import { expect, test } from 'vitest';
import {
  AdapterProvider,
  benchmarkAdapter,
  checkTreeShakable,
  compareAdapters,
  convertDateValue,
  createDateAdapter,
  isDayDisabled,
  loadAdapter,
  neutralToNative,
  runAdapterConformance,
  traceAdapter,
  validateSpan,
  type AdapterId,
} from './date-adapters.js';

const ids: AdapterId[] = ['native', 'temporal', 'date-fns', 'dayjs', 'luxon'];
const all = ids.map((i) => createDateAdapter(i));

test('every adapter passes conformance and they agree', () => {
  for (const a of all) expect(runAdapterConformance(a).conformant).toBe(true);
  expect(compareAdapters(all).consistent).toBe(true);
});
test('capabilities, plugins, calendars', () => {
  expect(createDateAdapter('luxon').capabilities.timeZones).toBe(true);
  expect(() => createDateAdapter('dayjs', {}, ['weekOfYear'])).toThrow(
    /customParseFormat/,
  );
  expect(() => createDateAdapter('date-fns').withCalendar('hebrew')).toThrow();
  expect(createDateAdapter('temporal').withCalendar('hebrew').calendar).toBe(
    'hebrew',
  );
  expect(
    createDateAdapter('temporal')
      .withCalendar('hebrew')
      .getDaysInMonth('2024-03-15'),
  ).toBeGreaterThan(27);
});
test('tokens, names, week, dst', () => {
  expect(neutralToNative('DD/MM/YYYY', createDateAdapter('luxon'))).toBe(
    'dd/LL/yyyy',
  );
  const a = createDateAdapter('native', { locale: 'es' });
  expect(a.getMonthNames()[0]).toBe('enero');
  expect(createDateAdapter('native', { weekStartsOn: 0 }).getWeekStart()).toBe(
    0,
  );
  expect(
    createDateAdapter('native', { zone: 'Pacific/Apia' }).startOfDay(
      '2011-12-30',
    ).skipped,
  ).toBe(true);
  expect(createDateAdapter('date-fns').startOfDay('2011-12-30').skipped).toBe(
    false,
  );
});
test('provider nesting, lazy load, convert, trace, bench, treeshake, span', async () => {
  const root = new AdapterProvider(createDateAdapter('luxon'), undefined, {
    zone: 'Europe/Paris',
  });
  expect(root.child(undefined, { locale: 'de' }).resolve().zone).toBe(
    'Europe/Paris',
  );
  expect(root.child(undefined, { zone: 'UTC' }, false).resolve().zone).toBe(
    'UTC',
  );
  const states: string[] = [];
  expect(
    await loadAdapter(async () => createDateAdapter('dayjs'), {
      onState: (s) => states.push(s),
    }),
  ).not.toBeNull();
  expect(
    await loadAdapter(Promise.reject(new Error('x')), {
      onState: (s) => states.push(s),
    }),
  ).toBeNull();
  expect(states).toEqual(['loading', 'ready', 'loading', 'error']);
  expect(convertDateValue('2024-03-15', all[1]!, all[3]!)).toBe('2024-03-15');
  const calls: string[] = [];
  traceAdapter(all[0]!, (c) => calls.push(c.method)).addDays('2024-01-01', 1);
  expect(calls).toEqual(['addDays']);
  expect(Object.keys(benchmarkAdapter(all[0]!, 2)).length).toBe(8);
  expect(
    checkTreeShakable({ sideEffects: false, exports: { './luxon': {} } }, [
      'luxon',
      'dayjs',
    ]).missing,
  ).toEqual(['dayjs']);
  expect(validateSpan(all[0]!, '2024-03-08', '2024-03-11', 2, 3).reason).toBe(
    'too-long',
  );
  expect(isDayDisabled(all[0]!, '2024-03-10', '2024-03-10', '2024-03-12')).toBe(
    false,
  );
});
