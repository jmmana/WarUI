/* eslint-disable @typescript-eslint/require-await */
import { afterEach, describe, expect, it } from 'vitest';
import {
  collectImportTable,
  detectImportParser,
  getImportParsers,
  ImportParserError,
  parseImportTable,
  registerImportParser,
  resetImportParsers,
  unregisterImportParser,
  UnsupportedImportFormatError,
  type ImportParser,
} from './import-parsers.js';
import { validateImport } from './import-validation.js';

afterEach(() => resetImportParsers());

function custom(id: string, extra: Partial<ImportParser> = {}): ImportParser {
  return {
    id,
    extensions: [],
    mimeTypes: [],
    async *parse() {
      yield { type: 'header', values: ['id', 'name'] };
      yield { type: 'row', values: ['1', 'Ada'], line: 2 };
      yield { type: 'row', values: ['x', 'Lin'], line: 3 };
    },
    ...extra,
  };
}

describe('import parser registry', () => {
  it('lists built-ins and rejects duplicates unless replaced', () => {
    expect(getImportParsers().map((p) => p.id)).toEqual(['csv', 'json', 'xlsx', 'ndjson']);
    expect(() => registerImportParser(custom('csv'))).toThrow(/already/u);
    registerImportParser(custom('csv', { extensions: ['dat'] }), {
      replace: true,
    });
    expect(detectImportParser({ fileName: 'a.dat' })?.id).toBe('csv');
    expect(unregisterImportParser('csv')).toBe(true);
  });
  it('detects explicit format, then sniff, then extension, then MIME', () => {
    registerImportParser(
      custom('a', {
        extensions: ['txt'],
        mimeTypes: ['text/x-a'],
        sniff: (s) => s.startsWith('AAA'),
      }),
    );
    registerImportParser(
      custom('b', { extensions: ['dat'], mimeTypes: ['text/x-b'] }),
    );
    expect(
      detectImportParser({ format: 'b', input: 'AAA', fileName: 'x.txt' })?.id,
    ).toBe('b');
    expect(detectImportParser({ input: 'AAA', fileName: 'x.dat' })?.id).toBe(
      'a',
    );
    expect(
      detectImportParser({
        input: 'zzz',
        fileName: 'x.DAT',
        mimeType: 'text/x-a',
      })?.id,
    ).toBe('b');
    expect(
      detectImportParser({ input: 'zzz', mimeType: 'Text/X-A; charset=utf-8' })
        ?.id,
    ).toBe('a');
    expect(detectImportParser({ input: '[1]', fileName: 'x.csv' })?.id).toBe(
      'json',
    );
    expect(
      detectImportParser({ input: 'q', fileName: 'x.bin' }),
    ).toBeUndefined();
    expect(() => detectImportParser({ format: 'nope' })).toThrow(
      UnsupportedImportFormatError,
    );
  });
  it('resolves conflicting sniffs by priority, then registration order', () => {
    registerImportParser(custom('low', { sniff: () => true }));
    registerImportParser(custom('high', { sniff: () => true }), {
      priority: 5,
    });
    expect(detectImportParser({ input: 'x' })?.id).toBe('high');
    unregisterImportParser('high');
    registerImportParser(custom('late', { sniff: () => true }));
    expect(detectImportParser({ input: 'x' })?.id).toBe('low');
  });
  it('lists accepted types when unsupported', async () => {
    await expect(
      parseImportTable({ text: 'a', fileName: 'm.txt' }),
    ).rejects.toThrow(/Accepted types: CSV \(\.csv, \.tsv\), JSON \(\.json\)/u);
  });
  it('requires a header or hasHeader:false', async () => {
    const noHeader = custom('nh', {
      async *parse() {
        yield { type: 'row', values: ['1', 'a', 'z'], line: 7 };
      },
    });
    await expect(collectImportTable(noHeader, '')).rejects.toMatchObject({
      parserId: 'nh',
      line: 7,
    });
    const t = await collectImportTable(noHeader, '', { hasHeader: false });
    expect(t.headers).toEqual(['Column 1', 'Column 2', 'Column 3']);
    await expect(
      collectImportTable(custom('e', { async *parse() {} }), ''),
    ).rejects.toThrow(/no header/u);
  });
  it('wraps parser errors with line context', async () => {
    const bad = custom('bad', {
      async *parse() {
        yield { type: 'header', values: ['a'] };
        yield { type: 'row', values: ['1'], line: 2 };
        throw new Error('boom');
      },
    });
    const error = await collectImportTable(bad, '').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ImportParserError);
    expect(error).toMatchObject({ parserId: 'bad', line: 2 });
  });
  it('validates custom parser output identically to CSV', async () => {
    registerImportParser(custom('cust'));
    const columns = [
      { id: 'id', importType: 'number' as const, required: true, unique: true },
      { id: 'name', required: true },
    ];
    const viaCsv = await validateImport(columns, {
      format: 'csv',
      file: 'id,name\n1,Ada\nx,Lin',
    });
    const viaCustom = await validateImport(columns, {
      format: 'cust',
      text: 'ignored',
    });
    expect(viaCustom.getImportReport()).toEqual(viaCsv.getImportReport());
    expect(viaCustom.rows).toEqual(viaCsv.rows);
  });
  it('lets a built-in be replaced and still feed validation', async () => {
    registerImportParser(custom('json'), { replace: true });
    const r = await validateImport([{ id: 'id' }, { id: 'name' }], {
      text: '[1]',
      format: 'json',
    });
    expect(r.rows).toHaveLength(2);
  });
});
