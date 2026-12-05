import { createSparseCells } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};
const live = (doc: Document, label: string) => {
  const p = make(doc, 'p', '', label);
  p.setAttribute('role', 'status');
  p.setAttribute('aria-live', 'polite');
  return p;
};
const table = (
  doc: Document,
  label: string,
  headers: string[],
  rows: unknown[][],
) => {
  const t = make(doc, 'table', '', label);
  const head = t.createTHead().insertRow();
  for (const h of headers) head.append(make(doc, 'th', h));
  const body = t.createTBody();
  for (const r of rows) {
    const tr = body.insertRow();
    for (const v of r) tr.insertCell().textContent = String(v ?? '');
  }
  return t;
};

const source = `const cells = createSparseCells({ rowCount: 100, columnCount: 8, emptyValue: '-' });
cells.setCellData(2, 3, 'Standup');
cells.getCellData(0, 0); // '-'
cells.clearCell(2, 3);   // releases the entry`;

export default {
  featureId: 'GRID-A03-F33',
  title: 'Sparse unbound cell storage',
  description: 'A blank grid that stores only the cells you write.',
  expectedBehavior:
    'Untouched cells return the empty value. Writing changes one coordinate. Clearing releases its entry. Bad indexes show an error beside the controls.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'unbound',
      description: 'Marks storage without records.',
    },
    { kind: 'Property', name: 'rowCount', description: 'Logical rows.' },
    { kind: 'Property', name: 'columnCount', description: 'Logical columns.' },
    { kind: 'Method', name: 'getCellData', description: 'Reads a coordinate.' },
    {
      kind: 'Method',
      name: 'setCellData',
      description: 'Writes a coordinate.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const cells = createSparseCells<string>({
      rowCount: 4,
      columnCount: 4,
      emptyValue: '-',
    });
    const num = (label: string, value: string) => {
      const i = make(doc, 'input', '', label);
      i.type = 'number';
      i.value = value;
      return i;
    };
    const row = num('Row', '1');
    const col = num('Column', '1');
    const val = make(doc, 'input', '', 'Value');
    val.type = 'text';
    val.value = 'Standup';
    const err = make(doc, 'p', '', 'Write error');
    err.setAttribute('role', 'alert');
    const info = make(doc, 'p', '', 'Stored cell count');
    const area = make(doc, 'div');
    const draw = () => {
      area.textContent = '';
      area.append(
        table(
          doc,
          'Sparse cells',
          Array.from(
            { length: cells.columnCount },
            (_, c) => `Column ${c + 1}`,
          ),
          Array.from({ length: cells.rowCount }, (_, r) =>
            Array.from({ length: cells.columnCount }, (_, c) =>
              cells.getCellData(r, c),
            ),
          ),
        ),
      );
      info.textContent = `Stored cells: ${cells.size} of ${cells.rowCount * cells.columnCount}`;
    };
    const run = (fn: () => void) => {
      err.textContent = '';
      try {
        fn();
      } catch (e) {
        err.textContent = e instanceof Error ? e.message : String(e);
      }
      draw();
    };
    target.append(
      make(doc, 'label', 'Row '),
      row,
      make(doc, 'label', ' Column '),
      col,
      make(doc, 'label', ' Value '),
      val,
      btn(doc, 'Write cell', () =>
        run(() =>
          cells.setCellData(
            Number(row.value) - 1,
            Number(col.value) - 1,
            val.value,
          ),
        ),
      ),
      btn(doc, 'Clear cell', () =>
        run(() =>
          cells.clearCell(Number(row.value) - 1, Number(col.value) - 1),
        ),
      ),
      btn(doc, 'Set dimensions to 6 by 6', () =>
        run(() => void cells.resize(6, 6)),
      ),
      err,
      area,
      info,
    );
    draw();
  },
} satisfies Example;
