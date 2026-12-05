import { createSheet, columnLabel } from '@warlockcode/warui-core';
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

const source = `const res = createSheet(matrix, 30);
if (res.ok) {
  res.sheet.coordinates.columnLabels; // A..Z, AA, AB...
  res.sheet.getAddressValue('AA12');  // { ok: true, value }
  res.sheet.coordinates.addressToCell('ZZ1'); // { ok: false, code: 'out-of-bounds' }
}`;

export default {
  featureId: 'GRID-A03-F31',
  title: 'A1 spreadsheet binding',
  description:
    'Lettered columns, numbered rows and address lookup over a plain matrix.',
  expectedBehavior:
    'Column labels progress from Z to AA and row labels start at 1. AA12 resolves to its matrix entry. A smaller sheet reports out-of-bounds.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'sheetCoordinates',
      description: 'Labels and address helpers.',
    },
    { kind: 'Property', name: 'rowCount', description: 'Rows in the sheet.' },
    {
      kind: 'Property',
      name: 'columnCount',
      description: 'Columns in the sheet.',
    },
    {
      kind: 'Method',
      name: 'addressToCell',
      description: 'Resolves "AA12" to indexes or an explicit error.',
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
    let cols = 30;
    const build = (columns: number) =>
      Array.from({ length: 20 }, (_, r) =>
        Array.from({ length: columns }, (_, c) => `${columnLabel(c)}${r + 1}`),
      );
    const input = make(doc, 'input', '', 'Cell address');
    input.type = 'text';
    input.value = 'AA12';
    const out = live(doc, 'Address result');
    const labels = make(doc, 'p', '', 'Column labels');
    const lookup = (address: string) => {
      const res = createSheet(build(cols), cols);
      if (!res.ok) return;
      labels.textContent = `Columns: ${res.sheet.coordinates.columnLabels.slice(24, 28).join(', ')}; first row label: ${res.sheet.coordinates.rowLabel(0)}`;
      const got = res.sheet.getAddressValue(address);
      out.textContent = got.ok
        ? `${address.toUpperCase()} = ${String(got.value)}`
        : `Error: ${got.message}`;
    };
    target.append(
      make(doc, 'label', 'Address '),
      input,
      btn(doc, 'Go to address', () => lookup(input.value)),
      btn(doc, 'Move to AA12', () => {
        input.value = 'AA12';
        lookup('AA12');
      }),
      btn(doc, 'Shrink sheet to 10 columns', () => {
        cols = 10;
        lookup(input.value);
      }),
      btn(doc, 'Grow sheet to 30 columns', () => {
        cols = 30;
        lookup(input.value);
      }),
      labels,
      out,
    );
    lookup('AA12');
  },
} satisfies Example;
