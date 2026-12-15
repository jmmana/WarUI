// @vitest-environment happy-dom
// The pasted-HTML path parses markup with the DOM, so this file needs it.
import { expect, it, vi } from 'vitest';
import { createClipboardCopy } from './clipboard-copy.js';
import { createClipboardPaste, parseClipboardTsv } from './clipboard-paste.js';
import { createGrid } from './create-grid.js';
import type { ValueTypeSpec } from './value-types.js';
const int: ValueTypeSpec = { fieldType: 'int' };

type Row = { id: number; name: string; age: string };
const make = (
  extra: Partial<Parameters<typeof createClipboardPaste>[1]> = {},
) => {
  const api = createGrid<Row>({
    rows: [
      { id: 1, name: 'a', age: '1' },
      { id: 2, name: 'b', age: '2' },
      { id: 3, name: 'c', age: '3' },
    ],
    getRowId: (r) => r.id,
    columns: [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name' },
      { id: 'age', field: 'age' },
    ],
  });
  const writes: [number, number, unknown][] = [];
  const onPasteRejected = vi.fn();
  const paste = createClipboardPaste(api, {
    setValue: (r, c, v) => writes.push([r, c, v]),
    onPasteRejected,
    ...extra,
  });
  return { api, paste, writes, onPasteRejected };
};

it('parses tab-separated data with quoted tabs, quotes and newlines', () => {
  expect(
    parseClipboardTsv('a\tb\n"x\ty"\t"line1\nline2"\n"he said ""hi"""\tz'),
  ).toEqual([
    ['a', 'b'],
    ['x\ty', 'line1\nline2'],
    ['he said "hi"', 'z'],
  ]);
  expect(parseClipboardTsv('a\r\nb')).toEqual([['a'], ['b']]);
  expect(parseClipboardTsv('')).toEqual([]);
});

it('ignores the HTML flavor by default and stores plain text only', () => {
  const { paste, writes } = make();
  const result = paste.paste(
    {
      text: 'x\ty',
      html: '<table><tr><td><script>1</script>evil</td></tr></table>',
    },
    { rowIndex: 0, columnIndex: 1 },
  );
  expect(result.ok).toBe(true);
  expect(writes).toEqual([
    [0, 1, 'x'],
    [0, 2, 'y'],
  ]);
  expect(result.message).toBe('Pasted 1 row by 2 columns');
});

it('html-sanitized reads table cells through the sanitizer and drops markup', () => {
  const { paste, writes } = make({ pasteFormat: 'html-sanitized' });
  paste.paste(
    {
      text: 'ignored',
      html: '<table><tr><td>one<script>alert(1)</script></td><td><b onclick="x()">two</b><img src=x onerror=y()></td></tr></table>',
    },
    { rowIndex: 0, columnIndex: 1 },
  );
  expect(writes.map((w) => w[2])).toEqual(['one', 'two']);
});

it('strips control and bidi characters', () => {
  const { paste, writes } = make();
  paste.paste({ text: 'a\u0000b‮c' }, { rowIndex: 0, columnIndex: 1 });
  expect(writes[0]![2]).toBe('abc');
});

it('rejects oversized pastes atomically with an announced message', () => {
  const { paste, writes, onPasteRejected } = make({ maxPasteCells: 3 });
  const r = paste.paste(
    { text: 'a\tb\nc\td' },
    { rowIndex: 0, columnIndex: 1 },
  );
  expect(r.ok).toBe(false);
  expect(r.rejection?.code).toBe('too-many-cells');
  expect(writes).toEqual([]);
  expect(onPasteRejected).toHaveBeenCalledOnce();
  const big = make({ maxPasteBytes: 5 }).paste.paste(
    { text: 'aaaaaaaa' },
    { rowIndex: 0, columnIndex: 1 },
  );
  expect(big.rejection?.code).toBe('too-large');
  expect(
    make().paste.paste({ text: '  ' }, { rowIndex: 0, columnIndex: 1 })
      .rejection?.code,
  ).toBe('empty');
});

it('rejects pastes beyond the grid boundary without partial writes', () => {
  const { paste, writes } = make();
  expect(
    paste.paste({ text: 'a\nb\nc\nd' }, { rowIndex: 0, columnIndex: 1 })
      .rejection?.code,
  ).toBe('out-of-bounds');
  expect(
    paste.paste({ text: 'a\tb\tc' }, { rowIndex: 0, columnIndex: 1 }).rejection
      ?.code,
  ).toBe('out-of-bounds');
  expect(writes).toEqual([]);
});

it('reports per-cell reasons for read-only cells and type failures, writing nothing', () => {
  const { paste, writes, onPasteRejected } = make({
    isCellEditable: (_r, c) => c !== 1,
    columnTypes: { age: int },
  });
  const r = paste.paste(
    { text: 'x\tnot-a-number\ny\t5' },
    { rowIndex: 0, columnIndex: 1 },
  );
  expect(r.rejection?.code).toBe('invalid-cells');
  expect(
    r.rejection?.cells.map((c) => [c.rowIndex, c.columnIndex, c.reason]),
  ).toEqual([
    [0, 1, 'read-only'],
    [0, 2, 'type-mismatch'],
    [1, 1, 'read-only'],
  ]);
  expect(writes).toEqual([]);
  expect(onPasteRejected).toHaveBeenCalledOnce();
});

it('converts typed values and honors onBeforePaste', () => {
  const ok = make({ columnTypes: { age: int } });
  ok.paste.paste({ text: '7' }, { rowIndex: 0, columnIndex: 2 });
  expect(ok.writes).toEqual([[0, 2, 7]]);
  const cancelled = make({ onBeforePaste: () => false });
  expect(
    cancelled.paste.paste({ text: 'x' }, { rowIndex: 0, columnIndex: 1 })
      .rejection?.code,
  ).toBe('cancelled');
  const replaced = make({ onBeforePaste: () => [['z']] });
  replaced.paste.paste({ text: 'x' }, { rowIndex: 0, columnIndex: 1 });
  expect(replaced.writes).toEqual([[0, 1, 'z']]);
});

it('reports permission-denied when the clipboard cannot be read', async () => {
  const { paste, onPasteRejected } = make({
    readClipboard: () => Promise.reject(new Error('denied')),
  });
  const r = await paste.pasteFromClipboard({ rowIndex: 0, columnIndex: 1 });
  expect(r.rejection?.code).toBe('permission-denied');
  expect(onPasteRejected).toHaveBeenCalledOnce();
  const good = make({ readClipboard: () => Promise.resolve({ text: 'q' }) });
  expect(
    (await good.paste.pasteFromClipboard({ rowIndex: 0, columnIndex: 1 })).ok,
  ).toBe(true);
});

it('copy guards formulas in both flavors but not typed numbers, and escapes HTML', async () => {
  const api = createGrid<{ id: number; note: string; n: number }>({
    rows: [
      { id: 1, note: '=HYPERLINK("http://evil","x")', n: -42 },
      { id: 2, note: '<img src=x onerror=alert(1)>', n: 5 },
    ],
    getRowId: (r) => r.id,
    columns: [
      { id: 'note', field: 'note' },
      { id: 'n', field: 'n' },
    ],
  });
  const sel = {
    getSelectedRanges: () => [
      { startRow: 0, endRow: 1, startColumn: 0, endColumn: 1 },
    ],
  };
  const written: { 'text/plain': string; 'text/html': string }[] = [];
  const copy = createClipboardCopy(api, {
    selection: sel,
    writeClipboard: (d) => void written.push(d),
  });
  await copy.copySelection();
  expect(written[0]!['text/plain']).toContain(`'=HYPERLINK`);
  expect(written[0]!['text/plain']).toContain('\t-42');
  expect(written[0]!['text/html']).toContain("'=HYPERLINK");
  expect(written[0]!['text/html']).not.toContain('<img');
  expect(written[0]!['text/html']).toContain('&lt;img');
  const off: typeof written = [];
  await createClipboardCopy(api, {
    selection: sel,
    clipboard: { formulaGuard: 'off' },
    writeClipboard: (d) => void off.push(d),
  }).copySelection();
  expect(off[0]!['text/plain']).toMatch(/^"=HYPERLINK|^=HYPERLINK/u);
  expect(() =>
    createClipboardCopy(api, {
      selection: sel,
      clipboard: { formulaGuard: 'bad' as never },
    }),
  ).toThrow();
});
