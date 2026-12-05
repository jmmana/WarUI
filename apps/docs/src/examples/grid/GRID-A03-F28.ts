import { createMatrixSource, validateMatrix } from '@warlockcode/warui-core';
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

const source = `const result = createMatrixSource({
  data: measurements,            // never transposed
  arrayLayout: 'columns',        // or 'rows'
  columnKeys: ['t', 'x', 'y'],
});
if (!result.ok) console.error(result.errors);
else result.source.setCellValue(1, 2, 42); // writes data[2][1]`;
const keys = ['t', 'x', 'y'];

export default {
  featureId: 'GRID-A03-F28',
  title: 'Matrix and column-array binding',
  description:
    'Show arrays stored per row or per column without transposing them.',
  expectedBehavior:
    'Both orientations display the same cell matrix. Edits go to the backing array. A ragged shape reports a validation error.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'arrayLayout',
      description: "'rows' or 'columns'.",
    },
    {
      kind: 'Property',
      name: 'columnKeys',
      description: 'One key per matrix column.',
    },
    {
      kind: 'Method',
      name: 'getRowKey',
      description: 'Stable key of a row index.',
    },
    {
      kind: 'Method',
      name: 'getCellValue',
      description: 'Reads a cell using the layout.',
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
    const rowMajor: unknown[][] = [
      [0, 1.5, 2.5],
      [1, 1.7, 2.4],
    ];
    const colMajor: unknown[][] = [
      [0, 1],
      [1.5, 1.7],
      [2.5, 2.4],
    ];
    let layout: 'rows' | 'columns' = 'rows';
    const status = live(doc, 'Matrix status');
    const area = make(doc, 'div');
    const draw = () => {
      const data = layout === 'rows' ? rowMajor : colMajor;
      const result = createMatrixSource({
        data,
        arrayLayout: layout,
        columnKeys: keys,
      });
      area.textContent = '';
      if (!result.ok) {
        status.textContent = `Invalid: ${result.errors[0]?.message}`;
        return;
      }
      const s = result.source;
      area.append(
        table(
          doc,
          'Matrix cells',
          keys,
          s.toRows().map((r) => keys.map((k) => r[k])),
        ),
        make(
          doc,
          'p',
          `Layout: ${layout}; backing array: ${JSON.stringify(data)}`,
          'Backing array',
        ),
      );
    };
    const current = () => {
      const data = layout === 'rows' ? rowMajor : colMajor;
      const r = createMatrixSource({
        data,
        arrayLayout: layout,
        columnKeys: keys,
      });
      return r.ok ? r.source : undefined;
    };
    target.append(
      btn(doc, 'Use row arrays', () => {
        layout = 'rows';
        status.textContent = 'Showing row arrays';
        draw();
      }),
      btn(doc, 'Use column arrays', () => {
        layout = 'columns';
        status.textContent = 'Showing column arrays';
        draw();
      }),
      btn(doc, 'Edit cell row 2, column y', () => {
        current()?.setCellValue(1, 2, 99);
        status.textContent = 'Edited row 2, column y';
        draw();
      }),
      btn(doc, 'Append observation', () => {
        current()?.appendRow([2, 1.9, 2.2]);
        status.textContent = 'Appended an observation';
        draw();
      }),
      btn(doc, 'Check a ragged shape', () => {
        const errors = validateMatrix([[1, 2, 3], [4]], keys);
        status.textContent = `Invalid: ${errors[0]?.message}`;
      }),
      area,
      status,
    );
    draw();
  },
} satisfies Example;
