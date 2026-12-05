import { createPrimitiveSource } from '@warlockcode/warui-core';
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

const source = `const list = createPrimitiveSource({
  primitiveSource: ['North', 'South', 'North'],
  valueColumn: 'region',
  getItemKey: (v, i) => 'r' + i,
});
grid.setRows(list.toRows()); // rows are { __key, region }`;

export default {
  featureId: 'GRID-A03-F32',
  title: 'Primitive list binding',
  description:
    'Show a list of strings or numbers; identity is the key, not the value.',
  expectedBehavior:
    'Equal entries with different keys are selected independently. Reordering keeps the selected item. A wrong item type reports an error at its entry.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'primitiveSource',
      description: 'The list of primitive values.',
    },
    {
      kind: 'Property',
      name: 'valueColumn',
      description: 'Column that shows the value.',
    },
    {
      kind: 'Method',
      name: 'getItemKey',
      description: 'Key of an entry, independent of its value.',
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
    const list = createPrimitiveSource<string>({
      primitiveSource: ['North', 'South', 'North'],
      valueColumn: 'region',
    });
    let selected: string | undefined;
    const ul = make(doc, 'ul', '', 'Region entries');
    const status = live(doc, 'List status');
    const draw = () => {
      ul.textContent = '';
      for (const item of list.items) {
        const li = make(doc, 'li');
        const b = btn(
          doc,
          `${list.describe(item.key)}${selected === item.key ? ' (selected)' : ''}`,
          () => {
            selected = item.key;
            status.textContent = `Selected ${list.describe(item.key)}`;
            draw();
          },
        );
        b.setAttribute('aria-pressed', String(selected === item.key));
        li.append(b);
        ul.append(li);
      }
    };
    target.append(
      make(doc, 'h3', 'Regions'),
      btn(doc, 'Add duplicate', () => {
        const item = list.add('North');
        status.textContent = `Added ${list.describe(item.key)}`;
        draw();
      }),
      btn(doc, 'Reverse order', () => {
        list.reorder(list.items.map((i) => i.key).reverse());
        status.textContent = 'Reversed';
        draw();
      }),
      btn(doc, 'Check a number entry', () => {
        const typed = createPrimitiveSource<unknown>({
          primitiveSource: ['a', 5],
          itemType: 'string',
        });
        status.textContent = `Binding error at entry ${typed.errors[0]?.index}: ${typed.errors[0]?.message}`;
      }),
      ul,
      status,
    );
    draw();
  },
} satisfies Example;
