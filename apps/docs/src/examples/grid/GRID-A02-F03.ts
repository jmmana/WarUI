import {
  createGrid,
  defineWarGrid,
  type ColumnDef,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `import { defineWarGrid } from '@warlockcode/warui-core';
defineWarGrid();
const el = document.createElement('war-grid');
el.setAttribute('theme', 'dark');
el.setAttribute('row-height', '32');
el.rowData = [{ id: 1, name: 'Product 1' }];
el.addEventListener('war-cell-click', (e) => console.log(e.detail));
document.body.append(el);`;

type GridEl = HTMLElement & { rowData: Record<string, unknown>[] };
type Item = { id: number; name: string };
const mirrorColumns: ColumnDef<Item>[] = [
  { id: 'id', field: 'id', header: 'Id', width: 80, sortable: true },
  { id: 'name', field: 'name', header: 'Name', width: 200, sortable: true },
];
const mirror = (rows: readonly Item[]) =>
  createGrid<Item>({
    batching: 'sync',
    rows,
    columns: mirrorColumns,
    getRowId: (row) => String(row.id),
  });
const make = (prefix: string): Item[] =>
  Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    name: `${prefix} ${i + 1}`,
  }));

export default {
  featureId: 'GRID-A02-F03',
  title: '<war-grid> custom element',
  description:
    'Use the grid as a standards-based custom element with attributes, properties and DOM events.',
  expectedBehavior:
    'Attribute changes apply live. Removing the element disposes the grid. Re-appending restores it with its last property state. Events show up in the log.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'defineWarGrid',
      description: 'Registers <war-grid>. Safe to call twice.',
    },
    {
      kind: 'Attribute',
      name: 'row-height, theme, selection-mode',
      description: 'Simple options, kept in sync with properties.',
    },
    {
      kind: 'Property',
      name: 'config, rowData, api',
      description: 'Complex data and the headless grid.',
    },
    {
      kind: 'Event',
      name: 'war-cell-click, war-selection-change',
      description: 'Bubbling, composed CustomEvents.',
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
    const tag = defineWarGrid();
    const el = doc.createElement(tag) as GridEl;
    el.setAttribute('aria-label', 'Products');
    el.setAttribute('theme', 'light');
    el.setAttribute('row-height', '24');
    el.setAttribute('selection-mode', 'single');
    el.rowData = make('Product') as unknown as Record<string, unknown>[];
    // The real grid shows the same rows; the <war-grid> element is the adapter under test.
    const demo = mountGridDemo<Item>(target, {
      grid: mirror(make('Product')),
      label: 'Source rows',
      selection: 'single',
      editable: [],
      height: 220,
    });
    const stage = demo.box('<war-grid> element');
    stage.append(el);
    const log = demo.log('Event log');
    const note = (text: string) => log.add(text);
    el.addEventListener('war-cell-click', (e) =>
      note(`war-cell-click ${JSON.stringify((e as CustomEvent).detail)}`),
    );
    el.addEventListener('war-selection-change', (e) =>
      note(`war-selection-change ${JSON.stringify((e as CustomEvent).detail)}`),
    );
    let updates = 0;
    demo.button('Edit row-height', () => {
      el.setAttribute(
        'row-height',
        el.getAttribute('row-height') === '24' ? '48' : '24',
      );
    });
    demo.button('Switch theme', () => {
      el.setAttribute(
        'theme',
        el.getAttribute('theme') === 'dark' ? 'light' : 'dark',
      );
    });
    demo.button('Assign new rowData', () => {
      updates++;
      const next = make(`Updated ${updates}`);
      el.rowData = next as unknown as Record<string, unknown>[];
      const previous = demo.grid;
      demo.setGrid(mirror(next));
      previous.dispose();
    });
    demo.button('Remove element', () => el.remove());
    demo.button('Re-append element', () => stage.append(el));
  },
} satisfies Example;
