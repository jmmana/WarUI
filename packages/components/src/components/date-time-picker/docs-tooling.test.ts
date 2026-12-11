import { expect, test } from 'vitest';
import * as d from './docs-tooling.js';

test('schema, snippet, values', () => {
  expect(d.knobFor(d.PICKER_OPTIONS[4]!).control).toBe('boolean');
  expect(d.snippet({ mode: 'range', locale: 'en-US', disabled: true })).toBe(
    '<war-date-picker mode="range" disabled></war-date-picker>',
  );
  expect(d.snippet({ locale: 'es' }, 'react')).toBe(
    '<WarDatePicker locale="es"></WarDatePicker>',
  );
  expect(d.convertValue('2024-03-15', 'epoch')).toBe(1710460800000);
  expect(d.valueMatchesMode('range', 'x')).toBe(false);
  expect(d.valueMatchesMode('multiple', ['a'])).toBe(true);
  const log = d.createEventLog();
  log.record('a', { z: 1, b: 2 });
  expect(log.entries[0]!.keys).toEqual(['b', 'z']);
  expect(d.missingAdapterMethods({ addDays: () => 1 })).toContain('parse');
});
test('warnings, checklist, playground, migration', () => {
  expect(d.warningLink('WDP002')).toContain('#wdp002');
  expect(d.searchWarnings('timezone').length).toBe(1);
  expect(d.runChecklist([{ statement: 's', check: () => true }])[0]!.pass).toBe(
    true,
  );
  expect(d.decodeState(d.encodeState({ a: 'é', n: 1 }))).toEqual({
    a: 'é',
    n: 1,
  });
  expect(Object.keys(d.exportProject('x', 'code'))).toEqual([
    'package.json',
    'tsconfig.json',
    'src/main.ts',
  ]);
  const warns: string[] = [];
  expect(
    d.applyAliases('react-datepicker', { selected: 1, locale: 'en' }, (m) =>
      warns.push(m),
    ),
  ).toEqual({ value: 1, locale: 'en' });
  expect(warns).toHaveLength(1);
  const w: string[] = [];
  const dep = d.createDeprecation('a', 'b', '3.0', (m) => w.push(m));
  dep();
  dep();
  expect(w).toHaveLength(1);
});
test('semver, docs versions, telemetry, licenses, matrix', () => {
  expect(d.classifyChange({ a: 'stable' }, { a: 'stable', b: 'stable' })).toBe(
    'minor',
  );
  expect(d.classifyChange({ a: 'stable' }, {})).toBe('major');
  expect(d.pickDocsVersion(['1.0.0', '1.2.0', '2.0.0'], '1.5.0')).toBe('1.2.0');
  expect(d.pickDocsVersion(['2.0.0'], '1.0.0')).toBeNull();
  const r = d.createNetworkRecorder();
  expect(r.clean).toBe(true);
  void r.fetch('x');
  expect(r.clean).toBe(false);
  expect(d.checkLicenses({ lit: 'BSD-3-Clause', x: 'GPL-3.0' })).toEqual([
    'x (GPL-3.0)',
  ]);
  expect(d.runCompatMatrix({ a: () => true, b: () => false }).allPass).toBe(
    false,
  );
});
