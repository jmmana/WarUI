import { expect, test } from 'vitest';
import * as s from './security.js';

test('escaping, csp, probe', () => {
  expect(s.sanitizeTemplate('<b onclick=x>')).not.toContain('<');
  expect(s.sanitizeTemplate('x', () => 'clean')).toBe('clean');
  expect(s.findDynamicCode('eval(1); new Function("x")').length).toBe(2);
  expect(s.findDynamicCode('setTimeout(() => 1, 0)')).toEqual([]);
  expect(s.findInlineStyles('<div style="a:b"><style>')).toBe(2);
  expect(s.positionVars(1.4, 2.6)).toEqual({
    '--war-popup-x': '1px',
    '--war-popup-y': '3px',
  });
  const p = s.createSideEffectProbe();
  expect(p.clean).toBe(true);
  p.store('local', 'k');
  expect(p.clean).toBe(false);
});
test('extremes and parsing', () => {
  expect(s.safeAddDays('9999-12-31', 1)).toBeNull();
  expect(s.safeAddDays('0001-01-01', -1)).toBeNull();
  expect(s.safeAddDays('0001-01-01', 1)).toBe('0001-01-02');
  expect(s.monthGrid(9999, 12)).toHaveLength(31);
  expect(s.monthGrid(10000, 1)).toBeNull();
  expect(s.parseDateSafe('2024-02-30')).toEqual({
    ok: false,
    reason: 'invalid',
  });
  expect(s.parseDateSafe('9'.repeat(100000))).toEqual({
    ok: false,
    reason: 'too-long',
  });
  expect(s.parseDateSafe('2024-3-5')).toEqual({ ok: true, iso: '2024-03-05' });
});
test('locale, trusted types, ids, privacy, pollution', () => {
  const fb = {
    months: Array(12).fill('m') as string[],
    weekdays: Array(7).fill('w') as string[],
  };
  expect(s.validateLocaleBundle({ months: ['x'], weekdays: [] }, fb)).toEqual({
    bundle: fb,
    valid: false,
  });
  expect(s.validateLocaleBundle(fb, { months: [], weekdays: [] }).valid).toBe(
    true,
  );
  expect(s.toSink('<i>', { createHTML: (x) => `T:${x}` }).kind).toBe('trusted');
  expect(s.toSink('<i>').kind).toBe('text');
  expect(s.generateId()).not.toBe(s.generateId());
  expect(s.safePickerUrl('javascript:alert(1)')).toBeNull();
  expect(s.safePickerUrl('https://x.test')).toBe('https://x.test');
  const r = s.createRecentDates();
  r.add('a');
  r.add('b');
  r.add('a');
  expect(r.items).toEqual(['a', 'b']);
  const m = s.safeParseOptions('{"__proto__":{"x":1},"a":2,"constructor":3}');
  expect(Object.keys(m)).toEqual(['a']);
  expect(Object.getPrototypeOf(m)).toBeNull();
  expect(({} as Record<string, unknown>)['x']).toBeUndefined();
});
test('cutover, degradation, clock, fuzz', () => {
  expect(s.describeCutover('1582-10-10', () => 'gap in Julian').exists).toBe(
    true,
  );
  expect(
    s.degradationPlan({
      intl: true,
      customElements: true,
      constructableStyles: true,
      js: true,
    }).mode,
  ).toBe('full');
  expect(
    s.degradationPlan({
      intl: true,
      customElements: false,
      constructableStyles: true,
      js: true,
    }).mode,
  ).toBe('native-input');
  const c = s.createClock(
    () => Date.UTC(2024, 11, 31, 23, 30),
    'Pacific/Auckland',
  );
  expect(c.today()).toBe('2025-01-01');
  expect(s.createClock(() => Date.UTC(2024, 5, 1)).twoDigitYear(99)).toBe(1999);
  expect(s.createClock(() => Date.UTC(2024, 5, 1)).twoDigitYear(30)).toBe(2030);
  const r = s.runSecurityFuzz();
  expect(r.pass).toBe(r.total);
});
