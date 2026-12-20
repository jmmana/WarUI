import { describe, expect, it } from 'vitest';
import {
  apiReference,
  auditExampleHtml,
  createRangeMachine,
  dateAdapters,
  debugSnapshot,
  decodeState,
  diffRanges,
  disallowedLicenses,
  docCoverage,
  encodeState,
  findNetworkCalls,
  firstHydrationMismatch,
  formatEventLine,
  importLineCost,
  isRangeValue,
  migrateOptions,
  migratePairedInputs,
  playgroundUrl,
  rangeOptionDocs,
  runChecklist,
  runCodemod,
  selectAdapter,
  sourceFor,
  suggestOption,
  unknownOptions,
  unsyncedOptions,
  validateOptions,
  warningCatalog,
  type SourceFlavor,
} from './exports.js';

describe('range value and docs helpers', () => {
  it('guards the range value shape', () => {
    expect(isRangeValue({ start: '2026-01-01' })).toBe(true);
    expect(isRangeValue({ start: 'nope' })).toBe(false);
    expect(isRangeValue(null)).toBe(false);
    expect(isRangeValue('2026-01-01')).toBe(false);
  });

  it('formats event lines with their payload type', () => {
    expect(formatEventLine('war-open', null)).toBe('war-open<void> null');
    expect(formatEventLine('war-x', 1)).toBe('war-x<unknown> 1');
  });

  it('measures documentation coverage and writes the reference', () => {
    expect(docCoverage(rangeOptionDocs).percent).toBe(100);
    const partial = docCoverage([
      { name: 'a' },
      { name: 'b', description: 'd', default: 'x', since: '1' },
    ]);
    expect(partial).toEqual({ percent: 50, missing: ['a'] });
    expect(apiReference(rangeOptionDocs)).toContain('| selection |');
    expect(
      unsyncedOptions(rangeOptionDocs, { selection: 1, extra: 2 }),
    ).toEqual(['extra']);
  });

  it.each([
    'html',
    'react',
    'vue',
    'angular',
    'svelte',
    'solid',
  ] as SourceFlavor[])('writes %s source from props', (flavor) => {
    const source = sourceFor(
      { selection: 'range', showWeekNumbers: true, months: 2, disabled: false },
      flavor,
    );
    expect(source).toContain('selection');
    expect(source.startsWith('<')).toBe(true);
  });

  it('round trips state through a link token', () => {
    const token = encodeState({ a: 'é', n: [1, 2] });
    expect(token).not.toMatch(/[+/=]/);
    expect(decodeState(token)).toEqual({ a: 'é', n: [1, 2] });
    expect(decodeState('!!!')).toBeUndefined();
    expect(decodeState(encodeState([] as never))).toEqual([]);
    expect(playgroundUrl('https://x.test', { a: 1 })).toMatch(
      /^https:\/\/x\.test#state=/,
    );
  });

  it('runs a checklist and survives a throwing check', () => {
    expect(
      runChecklist([
        { label: 'ok', check: () => true },
        { label: 'no', check: () => false },
        {
          label: 'throws',
          check: () => {
            throw new Error('x');
          },
        },
      ]).map((item) => item.passed),
    ).toEqual([true, false, false]);
  });
});

describe('range option validation and migration', () => {
  it('warns about wrong options with stable codes', () => {
    const warnings = validateOptions({
      min: '2026-02-01',
      max: '2026-01-01',
      rangeLengthMin: 9,
      rangeLengthMax: 3,
      showWeekNumbers: true,
    });
    expect(warnings.map((warning) => warning.code)).toEqual([
      'W001',
      'W002',
      'W005',
    ]);
    expect(validateOptions({ min: 'bad' })[0]!.code).toBe('W003');
    expect(warningCatalog['W004']).toBe('unknown option');
    expect(validateOptions({})).toEqual([]);
  });

  it('suggests the closest option name', () => {
    const known = ['selection', 'display', 'locale'];
    expect(suggestOption('selecton', known)).toBe('selection');
    expect(suggestOption('zzzzzzzz', known)).toBeUndefined();
    expect(unknownOptions({ selecton: 1, display: 2 }, known)).toEqual([
      { option: 'selecton', suggestion: 'selection' },
    ]);
  });

  it('describes a machine and migrates paired inputs', () => {
    const machine = createRangeMachine();
    expect(debugSnapshot(machine).phase).toBe('idle');
    machine.click('2026-01-01');
    expect(debugSnapshot(machine).phase).toBe('selecting-end');
    machine.click('2026-01-02');
    expect(debugSnapshot(machine).phase).toBe('complete');
    expect(migratePairedInputs('2026-01-05', '2026-01-01')).toEqual({
      start: '2026-01-01',
      end: '2026-01-05',
    });
    expect(migratePairedInputs('x', '2026-01-01')).toEqual({});
  });

  it('renames options from other pickers and lists what needs a human', () => {
    expect(
      migrateOptions({
        startDate: '2026-01-01',
        endDate: '2026-01-05',
        minDate: 'm',
        odd: 1,
      }),
    ).toEqual({
      migrated: {
        defaultValue: { start: '2026-01-01', end: '2026-01-05' },
        min: 'm',
      },
      manual: ['odd'],
    });
    expect(dateAdapters).toContain('luxon');
    expect(selectAdapter('luxon')).toBe('luxon');
    expect(selectAdapter('moment')).toBe('native');
  });

  it('rewrites source with a codemod and reports manual spots', () => {
    const result = runCodemod('picker({ minDate: a, startDate: b })\nother()');
    expect(result.output).toContain('min: a');
    expect(result.output).toContain('TODO(war-range)');
    expect(result.report).toEqual({ changes: 1, manualReview: [1] });
  });
});

describe('range audits', () => {
  it('finds network calls and disallowed licences', () => {
    expect(findNetworkCalls('await fetch(url); new WebSocket(a)')).toEqual([
      'fetch',
      'WebSocket',
    ]);
    expect(disallowedLicenses({ a: 'MIT', b: 'GPL-3.0' })).toEqual(['b']);
    expect(disallowedLicenses({ a: 'MIT' }, ['MIT'])).toEqual([]);
  });

  it('prices an import line', () => {
    const sizes = { a: 10, b: 5, '*': 99 };
    expect(importLineCost("import { a, b as c } from 'x'", sizes)).toBe(15);
    expect(importLineCost("import * as all from 'x'", sizes)).toBe(99);
  });

  it('finds the first hydration mismatch and range differences', () => {
    expect(firstHydrationMismatch('<a>1</a>', '<a>1</a>')).toBeUndefined();
    expect(firstHydrationMismatch('<a>1</a>', '<a>2</a>')).toEqual({
      index: 3,
      server: '1</a>',
      client: '2</a>',
    });
    expect(diffRanges({ start: 'a' }, { start: 'b', end: 'c' })).toEqual([
      'start: expected b, got a',
      'end: expected c, got undefined',
    ]);
  });

  it('audits example markup', () => {
    expect(
      auditExampleHtml(
        '<img src="a"><button></button><input><i tabindex="2"></i>',
      ),
    ).toEqual([
      'img without alt',
      'button without text',
      'input without label',
      'positive tabindex',
    ]);
    expect(auditExampleHtml('<img alt="x"><button>Go</button>')).toEqual([]);
  });
});
