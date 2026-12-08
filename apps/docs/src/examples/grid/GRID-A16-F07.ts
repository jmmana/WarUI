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
  groupBy: ['region', 'rep'],
  defaultExpanded: 1,
  hideGroupedColumns: true,
  groupColumnDef: { header: 'Region / Rep', width: 240 },
};
target.append(warGrid);
addSelect(
  'Display mode',
  [
    ['singleColumn', 'Single column'],
    ['columnPerLevel', 'Column per level'],
    ['fullWidthRow', 'Full width row'],
  ],
  (mode) => warGrid.groupingApi!.setDisplayMode(mode as 'singleColumn'),
);
`;

export default {
  featureId: 'GRID-A16-F07',
  title: 'Group column display modes',
  description:
    'Controls how group keys are presented. The options are a single auto-generated hierarchy column, one column per level, or keys shown inline in a full-width group row. Developers can also hide the source columns that are being grouped.',
  expectedBehavior:
    'Switch between one hierarchy column, one column per level and full width group rows, and hide the grouped source columns.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'options.grouping.displayMode (singleColumn | columnPerLevel | fullWidthRow)',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.hideGroupedColumns',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.groupColumnDef',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const { kit, demo } = mountGroupingDemo(target, {
      grouping: {
        hideGroupedColumns: true,
        groupColumnDef: { header: 'Region / Rep', width: 240 },
      },
    });
    demo.select(
      'Display mode',
      [
        ['singleColumn', 'Single column'],
        ['columnPerLevel', 'Column per level'],
        ['fullWidthRow', 'Full width row'],
      ],
      (mode) => kit.setDisplayMode(mode as 'singleColumn'),
    );
  },
} satisfies Example;
