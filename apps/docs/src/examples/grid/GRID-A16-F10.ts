import type { Example } from '../../lib/examples.js';
import { mountGroupingDemo, salesColumns } from './_demo/grouping-demo.js';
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
const panel = target.appendChild(document.createElement('div'));
const addCode = (title: string, initial = '') => {
  const pre = panel.appendChild(document.createElement('pre'));
  pre.setAttribute('aria-label', title);
  pre.textContent = initial;
  return pre;
};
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
const warGrid = document.createElement('war-grid') as WarGridElement<any>;
warGrid.label = 'Sales';
warGrid.rowData = createSales();
warGrid.columns = salesColumns;
warGrid.grouping = {
  defaultExpanded: 1,
  groupBy: ['region'],
  grandTotal: 'bottom',
  emptyAggregateText: 'no data',
  columns: salesColumns.map((c) =>
    c.id !== 'revenue'
      ? c
      : {
          ...c,
          aggregateLabel: 'Σ',
          aggregateFormatter: (value, _name, _context, locale) =>
            new Intl.NumberFormat(locale, {
              style: 'currency',
              currency: 'EUR',
            }).format(value as number),
        },
  ),
};
target.append(warGrid, panel);
addSelect(
  'Locale',
  [
    ['en-US', 'English'],
    ['de-DE', 'German'],
    ['es-CO', 'Spanish'],
  ],
  (locale) => warGrid.groupingApi!.setLocale(locale),
);
addToggle('Filter out every row', false, (on) =>
  warGrid.groupingApi!.setFilter(on ? () => false : undefined),
);
const out = addCode('Export');
addButton(
  'Export formatted',
  () =>
    (out.textContent = warGrid
      .groupingApi!.toText()
      .split('\\n')
      .slice(0, 5)
      .join('\\n')),
);
addButton(
  'Export raw',
  () =>
    (out.textContent = warGrid
      .groupingApi!.toText({ formatted: false })
      .split('\\n')
      .slice(0, 5)
      .join('\\n')),
);
`;

export default {
  featureId: 'GRID-A16-F10',
  title: 'Aggregate formatting and empty values',
  description:
    'Aggregate cells use their own formatter, prefix label and empty placeholder, separate from the leaf cells. Formatting is locale-aware, so totals read naturally.',
  expectedBehavior:
    'Aggregates have their own formatter, label and empty text. Change the locale, filter everything out, or compare raw and formatted export.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columns[].aggregateFormatter',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'columns[].aggregateLabel',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.grouping.emptyAggregateText',
      description:
        'Specified name. Available today through the `grouping` property of `<war-grid>` and its `groupingApi`.',
    },
    {
      kind: 'Option',
      name: 'options.locale',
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
        emptyAggregateText: 'no data',
        columns: salesColumns.map((c) =>
          c.id !== 'revenue'
            ? c
            : {
                ...c,
                aggregateLabel: 'Σ',
                aggregateFormatter: (value, _name, _context, locale) =>
                  new Intl.NumberFormat(locale, {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(value as number),
              },
        ),
      },
    });
    demo.select(
      'Locale',
      [
        ['en-US', 'English'],
        ['de-DE', 'German'],
        ['es-CO', 'Spanish'],
      ],
      (locale) => kit.setLocale(locale),
    );
    demo.toggle('Filter out every row', false, (on) =>
      kit.setFilter(on ? () => false : undefined),
    );
    const out = demo.code('Export');
    demo.button(
      'Export formatted',
      () => (out.textContent = kit.toText().split('\n').slice(0, 5).join('\n')),
    );
    demo.button(
      'Export raw',
      () =>
        (out.textContent = kit
          .toText({ formatted: false })
          .split('\n')
          .slice(0, 5)
          .join('\n')),
    );
  },
} satisfies Example;
