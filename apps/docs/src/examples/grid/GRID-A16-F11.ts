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
const toolbar = target.appendChild(document.createElement('div'));
const addField = (label: string, control: HTMLElement) => {
  const wrapper = toolbar.appendChild(document.createElement('label'));
  wrapper.append(label + ' ', control);
  return control;
};
const addSelect = (
  label: string,
  choices: readonly (readonly [string, string])[],
  onChange: (value: string) => void,
  initial?: string,
) => {
  const list = document.createElement('select');
  for (const [value, text] of choices)
    list.appendChild(
      Object.assign(document.createElement('option'), {
        value,
        textContent: text,
      }),
    );
  if (initial !== undefined) list.value = initial;
  list.addEventListener('change', () => onChange(list.value));
  addField(label, list);
  return list;
};
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  groupBy: ['region'],
  defaultExpanded: true,
  subtotalPosition: 'both',
};
target.append(warGrid);
addSelect(
  'Subtotals',
  [
    ['both', 'Both'],
    ['header', 'Header'],
    ['footer', 'Footer'],
    ['none', 'None'],
  ],
  (value) => warGrid.groupingApi!.setSubtotalPosition(value as 'both'),
);
`;

export default {
  featureId: 'GRID-A16-F11',
  title: 'Subtotal placement: group header vs group footer',
  description:
    "Subtotals can appear inline on the group header row, in a dedicated footer row after the group's children, or in both places. Footer rows keep totals visible after scrolling through long groups.",
  expectedBehavior:
    'Choose where subtotals appear: on the group row, in a footer row after its children, both or nowhere.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.subtotalPosition (header | footer | both | none)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.showFooterWhenCollapsed',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        groupBy: ['region'],
        defaultExpanded: true,
        subtotalPosition: 'both',
      },
    });
    demo.select(
      'Subtotals',
      [
        ['both', 'Both'],
        ['header', 'Header'],
        ['footer', 'Footer'],
        ['none', 'None'],
      ],
      (value) => kit.setSubtotalPosition(value as 'both'),
    );
  },
} satisfies Example;
