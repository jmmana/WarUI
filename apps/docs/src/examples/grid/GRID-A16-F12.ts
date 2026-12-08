import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo } from './_demo/grouping-demo.js';
import { gridSources } from '../../lib/grid-snippet.js';

const snippet = `import {
  defineWarGrid,
  type GroupingColumn,
  type WarGridColumn,
  type WarGridElement,
} from '@warlockcode/warui-core';

defineWarGrid();

const createSales = (count = 240) =>
  Array.from({ length: count }, (_, i) => {
    const units = 1 + ((i * 7) % 23);
    const price = 10 + ((i * 13) % 40);
    return {
      id: i,
      region: ['North', 'South', 'East', 'West'][(i * 5) % 4]!,
      rep: ['Ada', 'Bruno', 'Celia', 'Diego', 'Elena'][(i * 3) % 5]!,
      product: ['Anvil', 'Bolt', 'Crate'][i % 3]!,
      date: new Date(Date.UTC(2025, i % 18, 1 + (i % 27)))
        .toISOString()
        .slice(0, 10),
      units,
      price,
      revenue: units * price,
    };
  });
const salesColumns: (GroupingColumn<any> & WarGridColumn<any>)[] = [
  { id: 'region', header: 'Region' },
  { id: 'rep', header: 'Rep' },
  { id: 'product', header: 'Product' },
  { id: 'date', header: 'Date' },
  { id: 'units', header: 'Units', aggregate: 'sum' },
  { id: 'revenue', header: 'Revenue', aggregate: 'sum' },
];
const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addInput = (
  label: string,
  attributes: Record<string, string>,
  onInput: (value: string, box: HTMLInputElement) => void,
) => {
  const box = document.createElement('input');
  for (const [name, value] of Object.entries(attributes))
    box.setAttribute(name, value);
  box.addEventListener('input', () => onInput(box.value, box));
  addField(label, box);
  return box;
};
const addToggle = (
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
) => {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = checked;
  box.addEventListener('input', () => onChange(box.checked));
  addField(label, box);
  return box;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  groupBy: ['region'],
  grandTotal: 'bottom',
  grandTotalLabel: 'Grand total',
  defaultExpanded: false,
};
target.append(warGrid, panel);
const out = addCode('getGrandTotal()');
const show = () =>
  (out.textContent = JSON.stringify(warGrid.groupingApi!.getGrandTotal()));
addInput('Rep contains', { type: 'search' }, (text) => {
  warGrid.groupingApi!.setFilter(
    text
      ? (row) => row.rep.toLowerCase().includes(text.toLowerCase())
      : undefined,
  );
  show();
});
addToggle('Group by region', true, (on) =>
  warGrid.groupingApi!.setGroupBy(on ? ['region'] : []),
);
show();
`;

export default {
  featureId: 'GRID-A16-F12',
  title: 'Grand total row',
  description:
    "A single total row aggregates all rows that pass the active filters, using each column's aggregator. It can render inline at the end of the data or be hidden.",
  expectedBehavior:
    'A grand total row closes the grid and follows the filter; it works with or without grouping.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.grandTotal (none | top | bottom)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.grandTotalLabel',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'api.getGrandTotal',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        grandTotal: 'bottom',
        grandTotalLabel: 'Grand total',
        defaultExpanded: false,
      },
    });
    const out = demo.code('getGrandTotal()');
    const show = () => (out.textContent = JSON.stringify(kit.getGrandTotal()));
    demo.input('Rep contains', { type: 'search' }, (text) => {
      kit.setFilter(
        text
          ? (row) => row.rep.toLowerCase().includes(text.toLowerCase())
          : undefined,
      );
      show();
    });
    demo.toggle('Group by region', true, (on) =>
      kit.setGroupBy(on ? ['region'] : []),
    );
    show();
  },
} satisfies Example;
