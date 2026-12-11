import { expect, test } from 'vitest';
import * as t from './testing-helpers.js';

test('ids, zones, fixtures', () => {
  expect(t.testId('popup', 'a')).toBe('a-war-datepicker-popup');
  expect(t.allTestIds()).toHaveLength(5);
  expect(
    t.withTimeZone(
      'Pacific/Auckland',
      Date.UTC(2024, 2, 15, 23),
      (c) => c.today,
    ),
  ).toBe('2024-03-16');
  for (const f of t.DST_FIXTURES) expect(t.runFixture(f).pass).toBe(true);
});
test('harness and keys', () => {
  let sel: string | null = null;
  const pressed: string[] = [];
  const h = t.createHarness(
    {
      open: () => undefined,
      pick: (i) => (sel = i),
      selected: () => sel,
      press: (k) => pressed.push(k),
    },
    'cypress',
  );
  h.selectDate('2024-03-15');
  expect(h.getSelected()).toBe('2024-03-15');
  expect(h.log[0]).toBe('[cypress] selectDate(2024-03-15)');
  expect(h.pressKeys('ArrowRight x3, PageDown, Enter')).toHaveLength(5);
  expect(pressed.slice(0, 2)).toEqual(['ArrowRight', 'ArrowRight']);
  expect(() => t.parseKeyScript('a b c')).toThrow();
});
test('a11y, announcements, focus, visual', () => {
  const ok = {
    name: 'closed',
    hasLabel: true,
    gridHasName: true,
    focusable: 1,
    ariaExpandedOnTrigger: true,
  };
  expect(
    t
      .auditPicker([
        ok,
        { ...ok, name: 'err', hasError: true, hasLabel: false },
      ])
      .map((v) => v.rule),
  ).toEqual(['label', 'error-linked']);
  let n = 0;
  const r = t.createPickerAnnouncementRecorder(() => ++n);
  r.announce('March 2024');
  expect(r.heard).toEqual([{ at: 1, text: 'March 2024' }]);
  expect(
    t.getFocusOrder([
      { name: 'a', tabindex: 0 },
      { name: 'b', tabindex: -1 },
    ]),
  ).toEqual(['a']);
  expect(t.diffBaseline('abc', 'abd')).toBe(2);
  expect(t.localeLayoutRisks('ar-EG').dir).toBe('rtl');
  expect(t.staticPosition({ x: 1, y: 2, height: 10 })).toEqual({ x: 1, y: 16 });
  expect(t.baselineKey('dark', 'open')).toBe('dark/open/en-US');
});
test('vectors, fuzz, hydration, contract, matrices', () => {
  expect(t.runVectors((v) => v.expected).passed).toBe(4);
  expect(t.fuzzDatePicker(42).violations).toEqual([]);
  expect(t.fuzzDatePicker(42)).toEqual(t.fuzzDatePicker(42));
  expect(t.hydrationDeterminism({ value: '2024-03-15', locale: 'en-US' })).toBe(
    true,
  );
  expect(
    t.diffApi({ a: 'stable', b: 'stable' }, { a: 'beta', c: 'stable' }),
  ).toEqual({ breaking: ['a', 'b'], added: ['c'] });
  expect(
    t.coverageGaps({ x: { unit: true, harness: true, e2e: true, a11y: true } }),
  ).toEqual(['x:visual']);
  expect(
    t.staleSupport(
      [
        {
          browser: 'Chrome',
          platform: 'mac',
          verified: '2024-01-01',
          status: 'tested',
        },
      ],
      '2024-12-01',
    ),
  ).toEqual(['Chrome/mac']);
});
