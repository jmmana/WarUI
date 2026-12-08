import { parseQuickSyntax } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  parseQuickSyntax,
  type ColumnDef,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const filterRows = Array.from({ length: 300 }, (_, i) => ({
  id: i + 1,
  product:
    [
      'Monitor',
      'Keyboard',
      'Café grinder',
      'Cable',
      'Écran',
      'Chair',
      'Desk lamp',
      '',
      null,
    ][(i * 5) % 9] ?? null,
  category: ['Office', 'Hardware', 'Kitchen'][i % 3]!,
  price: (i * 7919) % 500,
  shipped: new Date(
    Date.UTC(2024, i % 12, (i % 27) + 1, (i * 7) % 24),
  ).toISOString(),
}));
const filterColumns: ColumnDef<any>[] = [
  { id: 'id', header: 'Id', field: 'id', width: 70 },
  { id: 'product', header: 'Product', field: 'product', width: 180 },
  { id: 'category', header: 'Category', field: 'category', width: 130 },
  { id: 'price', header: 'Price', field: 'price', width: 110 },
  { id: 'shipped', header: 'Shipped (UTC)', field: 'shipped', width: 220 },
];
const panel = target.appendChild(document.createElement('div'));
const addBox = (title: string) => {
  const section = panel.appendChild(document.createElement('section'));
  section.setAttribute('aria-label', title);
  section.appendChild(document.createElement('h3')).textContent = title;
  return section;
};
const toolbar = target.appendChild(document.createElement('div'));
const addButton = (
  label: string,
  run: () => void,
  _options?: { primary?: boolean; pressed?: boolean },
) => {
  const element = toolbar.appendChild(document.createElement('button'));
  element.type = 'button';
  element.textContent = label;
  element.addEventListener('click', run);
  return element;
};
let draw = () => {};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Products';
warGrid.rowData = filterRows;
warGrid.columns = filterColumns;
warGrid.gridOptions = {
  getRowId: (row: any) => row.id,
  defaultColDef: { sortable: true },
};
warGrid.filters = {
  onChange: () => draw(),
};
target.append(warGrid, panel);
const bar = addBox('Active filters');
draw = () =>
  bar.replaceChildren(
    ...warGrid.filterApi!.getChips().map((chip) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'wgd-btn';
      button.textContent = \`\${chip.label} ×\`;
      button.setAttribute('aria-label', \`Remove filter \${chip.label}\`);
      button.addEventListener('click', () =>
        warGrid.filterApi!.removeChip(chip.key),
      );
      return button;
    }),
  );
const add = () => {
  warGrid.filterApi!.setColumn(
    'price',
    parseQuickSyntax('price', 'number', '>100'),
  );
  warGrid.filterApi!.setQuick('office');
};
addButton('Add filters', add);
addButton('Clear all', () => warGrid.filterApi!.clear());
add();
`;

export default {
  featureId: 'GRID-A10-F20',
  title: 'Filter status chips',
  description:
    "A chip bar summarizes each active filter (column, quick search, external label) as a removable chip. A 'Clear all' action removes every filter. Chips make the filtered state obvious and reversible with one action.",
  expectedBehavior:
    'Each active filter is a removable chip; Clear all removes them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getChips',
      description: 'One entry per active filter.',
    },
    { kind: 'Method', name: 'removeChip', description: 'Removes one.' },
    { kind: 'Method', name: 'clear', description: 'Removes all.' },
  ],
  sources: gridSources(snippet),
  render(target) {
    let draw = () => {};
    const { filters, demo } = mountFilterDemo(target, {
      onChange: () => draw(),
    });
    const bar = demo.box('Active filters');
    draw = () =>
      bar.replaceChildren(
        ...filters.getChips().map((chip) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = `${chip.label} ×`;
          button.setAttribute('aria-label', `Remove filter ${chip.label}`);
          button.addEventListener('click', () => filters.removeChip(chip.key));
          return button;
        }),
      );
    const add = () => {
      filters.setColumn('price', parseQuickSyntax('price', 'number', '>100'));
      filters.setQuick('office');
    };
    demo.button('Add filters', add);
    demo.button('Clear all', () => filters.clear());
    add();
  },
} satisfies Example;
