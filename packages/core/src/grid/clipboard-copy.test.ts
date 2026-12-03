import { expect, it, vi } from 'vitest';
import { createClipboardCopy, quoteTsv } from './clipboard-copy.js';
import { createGrid } from './create-grid.js';
import type { CellRange } from './range-selection.js';

type Row = {
  id: number;
  when: string;
  amount: number;
  paid: boolean;
  note: string | null;
};
const rows: Row[] = [
  { id: 1, when: '2024-03-01', amount: 1200.5, paid: true, note: 'a\tb' },
  {
    id: 2,
    when: '2024-03-02',
    amount: 5,
    paid: false,
    note: 'say "hi"\nthere',
  },
  { id: 3, when: '2024-03-03', amount: 7, paid: true, note: null },
  { id: 4, when: '2024-03-04', amount: 9, paid: true, note: '🌍 東京' },
];
const api = createGrid<Row>({
  rows,
  getRowId: (r) => r.id,
  columns: [
    { id: 'id', header: 'Order', field: 'id' },
    { id: 'when', field: 'when' },
    { id: 'amount', field: 'amount' },
    { id: 'paid', field: 'paid' },
    { id: 'note', field: 'note' },
  ],
});
const range = (a: number, b: number, c: number, d: number): CellRange => ({
  startRow: a,
  endRow: b,
  startColumn: c,
  endColumn: d,
});
const make = (
  ranges: CellRange[],
  extra: Partial<Parameters<typeof createClipboardCopy<Row>>[1]> = {},
) => {
  const written: { 'text/plain': string; 'text/html': string }[] = [];
  const copy = createClipboardCopy(api, {
    selection: { getSelectedRanges: () => ranges },
    writeClipboard: (d) => {
      written.push(d);
    },
    ...extra,
  });
  return { copy, written };
};

it('quotes tabs, newlines and quotes', () => {
  expect(quoteTsv('plain')).toBe('plain');
  expect(quoteTsv('a\tb')).toBe('"a\tb"');
  expect(quoteTsv('x"y')).toBe('"x""y"');
  expect(quoteTsv('l1\nl2')).toBe('"l1\nl2"');
});

it('copies typed values as TSV and an HTML table with headers', async () => {
  const { copy, written } = make([range(0, 1, 0, 3)], {
    clipboard: { includeHeaders: true },
  });
  const r = await copy.copySelection();
  expect(r.message).toBe('Copied 2 rows by 4 columns');
  expect(r.plain).toBe(
    'Order\twhen\tamount\tpaid\n1\t2024-03-01\t1200.5\ttrue\n2\t2024-03-02\t5\tfalse',
  );
  expect(written[0]?.['text/html']).toContain('<th>Order</th>');
  expect(written[0]?.['text/html']).toContain('<td>1200.5</td>');
});

it('copies a single cell without a trailing newline and handles unicode', async () => {
  const one = await make([range(0, 0, 0, 0)]).copy.copySelection();
  expect(one.plain).toBe('1');
  const uni = await make([range(3, 3, 4, 4)]).copy.copySelection();
  expect(uni.plain).toBe('🌍 東京');
  const quoted = await make([range(0, 1, 4, 4)]).copy.copySelection();
  expect(quoted.plain).toBe('"a\tb"\n"say ""hi""\nthere"');
  const empty = await make([range(2, 2, 4, 4)]).copy.copySelection();
  expect(empty.plain).toBe('');
});

it('lets beforeCopy change or cancel the payload', async () => {
  const changed = make([range(0, 0, 0, 0)], {
    onBeforeCopy: () => ({ plain: 'X' }),
  });
  expect((await changed.copy.copySelection()).plain).toBe('X');
  expect(changed.written[0]?.['text/plain']).toBe('X');
  const cancelled = make([range(0, 0, 0, 0)], { onBeforeCopy: () => false });
  const r = await cancelled.copy.copySelection();
  expect(r).toMatchObject({ ok: false, cancelled: true });
  expect(cancelled.written).toHaveLength(0);
});

it('blocks a non-rectangular multi-range selection', async () => {
  const { copy, written } = make([range(0, 0, 0, 0), range(2, 2, 2, 2)]);
  const r = await copy.copySelection();
  expect(r.ok).toBe(false);
  expect(r.message).toContain('not a rectangle');
  expect(written).toHaveLength(0);
  const adjacent = make([range(0, 0, 0, 1), range(1, 1, 0, 1)]);
  expect((await adjacent.copy.copySelection()).ok).toBe(true);
});

it('uses the display formatter in formatted mode and custom serializers', async () => {
  const { copy } = make([range(0, 0, 2, 2)], {
    valueMode: 'formatted',
    formatCell: (row) => `$${row.amount}`,
  });
  expect((await copy.copySelection()).plain).toBe('$1200.5');
  copy.setValueMode('raw');
  expect((await copy.copySelection()).plain).toBe('1200.5');
  const custom = make([range(0, 0, 3, 3)], {
    clipboard: { serializeCell: ({ value }) => (value ? 'Yes' : 'No') },
  });
  expect((await custom.copy.copySelection()).plain).toBe('Yes');
});

it('handles disabled, empty selection, keyboard and write failure', async () => {
  const off = make([range(0, 0, 0, 0)], { clipboard: { enabled: false } });
  expect((await off.copy.copySelection()).ok).toBe(false);
  expect(off.copy.handleKeydown({ key: 'c', ctrlKey: true })).toBe(false);
  expect((await make([]).copy.copySelection()).message).toContain('Nothing');
  const onCopy = vi.fn();
  const on = make([range(0, 0, 0, 0)], { onCopy });
  expect(on.copy.handleKeydown({ key: 'c', metaKey: true })).toBe(true);
  expect(on.copy.handleKeydown({ key: 'v', ctrlKey: true })).toBe(false);
  await Promise.resolve();
  await Promise.resolve();
  expect(onCopy).toHaveBeenCalled();
  const failing = make([range(0, 0, 0, 0)], {
    writeClipboard: () => Promise.reject(new Error('no')),
  });
  expect((await failing.copy.copySelection()).ok).toBe(false);
  expect(on.copy.getShortcuts().length).toBe(1);
});
