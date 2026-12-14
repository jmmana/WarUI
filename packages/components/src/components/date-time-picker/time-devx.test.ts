import { expect, test } from 'vitest';
import * as d from './time-devx.js';

test('clock, rounding and DST', () => {
  const c = d.createTimeClock(Date.UTC(2024, 0, 1, 10, 7));
  c.freeze();
  expect(d.nowTime(c, 15)).toBe('10:00');
  expect(d.nowTime(c, 15, 'ceil')).toBe('10:15');
  c.advance(10 * 60_000);
  expect(d.nowTime(c)).toBe('10:17');
  c.setNow(Date.UTC(2024, 2, 10, 12, 0));
  expect(d.wallTimeIn(c.now(), 'America/New_York').offsetMinutes).toBe(-240);
  expect(d.dstGap('America/New_York', '2024-03-10').springForward).toBe(true);
  expect(d.dstGap('America/New_York', '2024-03-11').springForward).toBe(false);
});

test('harness drives a target', () => {
  let v = '09:00';
  const h = new d.TimePickerHarness({
    setTime: (t) => (v = t),
    getValue: () => v,
  });
  h.typeText('2:30 pm').selectMinute(45).selectPeriod('AM');
  expect(h.getValue()).toBe('02:45');
  expect(h.calls[0]).toBe('typeText 2:30 pm');
  expect(d.testSelector('hour', 'a')).toBe('[data-testid="a"] [part~="hour"]');
});

test('parse, format and matrix', () => {
  expect(d.parseTimeInput('9:05 pm')).toBe('21:05');
  expect(d.parseTimeInput('9:05', { strict: true })).toBeUndefined();
  expect(d.parseTimeInput('25:00')).toBeUndefined();
  expect(
    d.formatTimeLabel('14:30', { locale: 'en-US', hourCycle: 'h12' }),
  ).toMatch(/2:30\s?PM/);
  const m = d.localeMatrix(['en-US', 'ar-EG'], ['h12', 'h23']);
  expect(m.length).toBe(4);
  expect(m.find((r) => r.locale === 'ar-EG')?.dir).toBe('rtl');
});

test('field model, keyboard, a11y, warnings, inspector', () => {
  const f = new d.TimeFieldModel({
    required: true,
    minTime: '09:00',
    initial: null,
  });
  expect(f.errors).toEqual(['required']);
  f.set('08:00');
  f.blur();
  expect([f.errors, f.dirty, f.touched]).toEqual([['minTime'], true, true]);
  f.reset();
  expect([f.dirty, f.touched]).toEqual([false, false]);
  expect(
    d.keyboardStep('23:55', 'ArrowUp', { minuteStep: 10, segment: 'minute' }),
  ).toBe('00:05');
  expect(d.keyboardStep('10:00', 'ArrowDown', { segment: 'hour' })).toBe(
    '09:00',
  );
  expect(
    d.nextSegment(['hour', 'minute', 'period'], 'period', 'ArrowRight', true),
  ).toBe('hour');
  expect(d.nextSegment(['hour', 'minute'], 'hour', 'ArrowLeft', false)).toBe(
    'hour',
  );
  expect(d.auditAccessibility({ errors: true, open: true })).toEqual([
    'missing-accessible-name',
    'error-not-described',
    'popup-without-role',
  ]);
  expect(
    d
      .devWarnings({
        minuteStep: 7,
        minTime: '10:00',
        maxTime: '09:00',
        value: '08:00',
      })
      .map((w) => w.code),
  ).toEqual(['W001', 'W002', 'W003', 'W004']);
  expect(d.devWarnings({ minuteStep: 7 }, false)).toEqual([]);
  const i = new d.TimeEventInspector();
  i.record('valueChange', '10:00');
  i.record('focus', null, 'api');
  expect(i.filter('focus')[0]?.seq).toBe(2);
});

test('migration, changelog, licence, bench, sandbox', () => {
  expect(d.migrate({ minuteInterval: 15, is24Hour: true }).options).toEqual({
    minuteStep: 15,
    hourCycle: 'h23',
  });
  const log = [
    { version: '0.9.0', type: 'added', text: 'a' },
    { version: '0.10.0', type: 'breaking', text: 'b' },
  ] as const;
  expect(d.filterChangelog(log, { from: '0.10.0' }).length).toBe(1);
  expect(d.filterChangelog(log, { type: 'added' })[0]?.text).toBe('a');
  expect(d.verifyLicence({ license: 'MIT', files: ['LICENSE'] }).ok).toBe(true);
  expect(d.verifyLicence({ dependencies: { x: '1' } }).problems.length).toBe(3);
  expect(d.networkAudit(['https://a/x'], ['https://a'])).toEqual([]);
  let t = 0;
  expect(
    d.benchmarkInstances(
      10,
      () => (t += 1),
      () => t,
    ).count,
  ).toBe(10);
  const s = { controls: { step: 5 }, clock: 1, locale: 'de-DE' };
  expect(d.parseSandbox(d.serializeSandbox(s))).toEqual(s);
  expect(d.parseSandbox('%%%')).toBeUndefined();
  expect(d.exportHarnessScript(['open', 'setTime 10:00'])).toContain(
    'harness.setTime("10:00");',
  );
});
