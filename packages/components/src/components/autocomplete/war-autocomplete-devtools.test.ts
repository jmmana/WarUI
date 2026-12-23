import './autocomplete-feature-all.js';
import { describe, expect, it } from 'vitest';
import {
  getAutoCompleteDatasetAdvisories,
  createAutoCompleteDebugSnapshot,
  getAutoCompleteDecodeConfig,
  getAutoCompleteDiagnose,
  getAutoCompleteEncodeConfig,
  autoCompleteExplainMatches,
  getAutoCompleteFromDatalist,
  autoCompleteLocaleCoverage,
  autoCompletePseudoLocale,
  getAutoCompleteReportWarnings,
  getAutoCompleteTranslateConfig,
  getAutoCompleteUpgradeConfig,
  getAutoCompleteWarningCatalog,
} from './autocomplete-devtools.js';

const codes = (c: Parameters<typeof getAutoCompleteDiagnose>[0]): string[] =>
  getAutoCompleteDiagnose(c).map((w) => w.code);

describe('A26 developer diagnostics', () => {
  it('F09 F13 flags missing names and empty sources', () => {
    expect(codes({})).toEqual(['NO_ACCESSIBLE_NAME', 'NO_DATA_SOURCE']);
    expect(codes({ label: 'x', options: ['a'] })).toEqual([]);
    expect(codes({ placeholder: 'p', options: ['a'] })).toEqual([
      'PLACEHOLDER_AS_LABEL',
    ]);
  });
  it('F10 catalog has one entry per code the checker can emit', () => {
    const cat = getAutoCompleteWarningCatalog().map((w) => w.code);
    expect(cat).toContain('OPTIONS_AND_SOURCE');
    expect(new Set(cat).size).toBe(cat.length);
  });
  it('F11 conflicting combinations', () => {
    const c = codes({
      label: 'x',
      options: ['a'],
      dataSource: () => [],
      freeSolo: true,
      autoSelect: true,
      disabled: true,
      readonly: true,
      minChars: -1,
    });
    expect(c).toEqual([
      'OPTIONS_AND_SOURCE',
      'FREESOLO_AUTOSELECT',
      'DISABLED_READONLY',
      'NEGATIVE_NUMBER',
    ]);
  });
  it('F12 async diagnostics', () => {
    expect(
      codes({ label: 'x', dataSource: () => [], debounce: 0, minChars: 0 }),
    ).toEqual(['ASYNC_NO_DEBOUNCE', 'ASYNC_MIN_CHARS_ZERO']);
  });
  it('F23 production is silent, development logs', () => {
    const logged: string[] = [];
    const w = getAutoCompleteDiagnose({});
    expect(
      getAutoCompleteReportWarnings(w, {
        production: true,
        log: (x) => logged.push(x.code),
      }),
    ).toBe(0);
    expect(logged).toEqual([]);
    expect(
      getAutoCompleteReportWarnings(w, { log: (x) => logged.push(x.code) }),
    ).toBe(2);
  });
  it('F24 dataset advisories', () => {
    expect(getAutoCompleteDatasetAdvisories({ size: 100 })).toEqual([]);
    expect(
      getAutoCompleteDatasetAdvisories({ size: 20000 }).map((a) => a.code),
    ).toEqual(['VIRTUALIZE', 'SERVER_FILTER', 'CAP_RESULTS', 'RAISE_DEBOUNCE']);
  });
  it('F21 upgrade renames deprecated options', () => {
    const r = getAutoCompleteUpgradeConfig({
      minLength: 2,
      delay: 200,
      label: 'x',
    });
    expect(r.config).toEqual({ minChars: 2, debounce: 200, label: 'x' });
    expect(r.changes.map((c) => c.from)).toEqual(['minLength', 'delay']);
  });
  it('F20 translator maps known keys and reports the rest', () => {
    const r = getAutoCompleteTranslateConfig('jqueryui', {
      minLength: 1,
      appendTo: 'body',
    });
    expect(r).toEqual({ config: { minChars: 1 }, unmapped: ['appendTo'] });
  });
  it('F19 datalist mapping', () => {
    expect(getAutoCompleteFromDatalist({ list: ['a'], placeholder: 'p' })).toEqual(
      {
        options: ['a'],
        freeSolo: true,
        minChars: 0,
        placeholder: 'p',
      },
    );
  });
  it('F08 config URL round-trips and rejects garbage', () => {
    const c = { minChars: 2, label: 'Ünï' };
    expect(getAutoCompleteDecodeConfig(`#${getAutoCompleteEncodeConfig(c)}`)).toEqual(
      c,
    );
    expect(getAutoCompleteDecodeConfig('%E0%A4%A')).toBeNull();
    expect(getAutoCompleteDecodeConfig('[1]')).toBeNull();
  });
  it('F18 snapshot redacts the query and summarizes functions and lists', () => {
    const s = createAutoCompleteDebugSnapshot(
      { label: 'x', options: ['a', 'b'], dataSource: () => [] },
      { query: 'secret', open: true },
      { now: () => new Date(0) },
    );
    expect(s.config).toMatchObject({
      options: '[2 items]',
      dataSource: '[function]',
    });
    expect(s.state.query).toBe('[6 chars]');
    expect(s.at).toBe('1970-01-01T00:00:00.000Z');
  });
  it('F17 match explanation ranks exact, prefix, word, contains', () => {
    const r = autoCompleteExplainMatches(
      ['Banana', 'Blue Ban', 'xban', 'ban'],
      'ban',
    );
    expect(r.map((m) => m.kind)).toEqual([
      'exact',
      'prefix',
      'word',
      'contains',
    ]);
  });
  it('F25 pseudo-locale and coverage', () => {
    expect(autoCompletePseudoLocale('Open')).toBe('[Ópén~~]');
    expect(autoCompleteLocaleCoverage({ a: '1', b: '2' }, { a: 'x' })).toEqual({
      missing: ['b'],
      coverage: 0.5,
    });
  });
});
