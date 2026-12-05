import { enhanceTable } from '@warlockcode/warui-core';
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

const source = `const enhanced = enhanceTable(document.querySelector('table'), {
  attributeMap: { 'data-sku': 'sku' },
  onEnhanced: (data) => renderGrid(data.headers, data.rows),
});
enhanced.restore(); // original table returns to the same place`;

export default {
  featureId: 'GRID-A03-F29',
  title: 'Enhance a static HTML table',
  description:
    'Turn a published table into sortable grid data, and put it back.',
  expectedBehavior:
    'Headers and body text import in table order, markup imports as text, and restore returns the table to its position.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'enhanceTable',
      description: 'Reads a table and swaps in a host.',
    },
    {
      kind: 'Property',
      name: 'attributeMap',
      description: 'Allowlisted data attributes to import.',
    },
    {
      kind: 'Method',
      name: 'restore',
      description: 'Returns the original table.',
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
    const wrap = make(doc, 'div');
    const status = live(doc, 'Enhancement status');
    const original = table(
      doc,
      'Price list',
      ['Item', 'Price'],
      [
        ['Pen', 2],
        ['Ink', 9],
        ['Paper', 4],
      ],
    );
    original.insertBefore(
      make(doc, 'caption', 'Price list'),
      original.firstChild,
    );
    // Untrusted markup stays text.
    original.tBodies[0]!.rows[0]!.cells[0]!.innerHTML =
      '<b>Pen</b> <i>(<img alt="">)</i>';
    wrap.append(original);
    let enhanced: ReturnType<typeof enhanceTable> | undefined;
    let sortedAsc = true;
    const draw = () => {
      if (!enhanced) return;
      const data = enhanced.data;
      const rows = [...data.rows].sort((a, b) =>
        sortedAsc
          ? Number(a.cells[1]) - Number(b.cells[1])
          : Number(b.cells[1]) - Number(a.cells[1]),
      );
      enhanced.host.textContent = '';
      enhanced.host.append(
        table(
          doc,
          data.caption ?? 'Enhanced table',
          [...data.headers],
          rows.map((r) => r.cells),
        ),
      );
    };
    target.append(
      btn(doc, 'Enhance table', () => {
        if (enhanced?.enhanced) return;
        const t = wrap.querySelector('table');
        if (!t) return;
        enhanced = enhanceTable(t);
        draw();
        status.textContent = `Enhanced: ${enhanced.data.rows.length} rows`;
      }),
      btn(doc, 'Sort by price', () => {
        sortedAsc = !sortedAsc;
        draw();
        status.textContent = sortedAsc
          ? 'Sorted ascending'
          : 'Sorted descending';
      }),
      btn(doc, 'Restore static table', () => {
        enhanced?.restore();
        status.textContent = 'Static table restored';
      }),
      wrap,
      status,
    );
  },
} satisfies Example;
