import {
  createNumberColumn,
  type NegativeStyle,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const revenue = createNumberColumn({
  type: 'number',
  locale: 'de-DE',
  numberFormat: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
  negativeStyle: 'parentheses',
  nullAs: '\u2014',
});
revenue.renderCell(cellElement, row.revenue);
const sorted = revenue.sort(rows, (r) => r.revenue);`;

interface Metric {
  name: string;
  units: number;
  revenue: number | null;
  growth: number;
}

const metrics: Metric[] = [
  { name: 'North', units: 12345, revenue: 1234567.5, growth: 0.125 },
  { name: 'South', units: 800, revenue: -2500, growth: -0.04 },
  { name: 'East', units: 45, revenue: 980, growth: 0.5 },
  { name: 'West', units: 9, revenue: null, growth: 0 },
];

export default {
  featureId: 'GRID-A07-F04',
  title: 'Number column type',
  description:
    'The number column type right-aligns values and formats them with Intl.NumberFormat, with numeric sorting and a negative style.',
  expectedBehavior:
    'All numeric cells reformat immediately. Sorting stays numeric regardless of the display format. Negative values follow the selected style.',
  controls: [],
  api: [
    { kind: 'Option', name: 'type', description: "'number'." },
    {
      kind: 'Option',
      name: 'numberFormat',
      description: 'Intl.NumberFormat options.',
    },
    { kind: 'Option', name: 'locale', description: 'Locale tag.' },
    {
      kind: 'Option',
      name: 'align',
      description: "Defaults to 'right'.",
    },
    {
      kind: 'Option',
      name: 'negativeStyle',
      description: "'minus', 'parentheses' or 'red'.",
    },
    {
      kind: 'Option',
      name: 'nullAs',
      description: 'Text shown for null and undefined.',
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
    const select = (label: string, values: string[]) => {
      const el = doc.createElement('select');
      for (const v of values) el.add(new Option(v, v));
      const wrap = doc.createElement('label');
      wrap.append(`${label} `, el);
      return { el, wrap };
    };
    const num = (label: string, value: number) => {
      const el = doc.createElement('input');
      el.type = 'number';
      el.min = '0';
      el.max = '20';
      el.value = String(value);
      const wrap = doc.createElement('label');
      wrap.append(`${label} `, el);
      return { el, wrap };
    };
    const locale = select('Locale', ['en-US', 'de-DE', 'fr-FR', 'ja-JP']);
    const notation = select('Notation', ['standard', 'compact', 'scientific']);
    const negative = select('Negative style', ['minus', 'parentheses', 'red']);
    const minFd = num('Min fraction digits', 2);
    const maxFd = num('Max fraction digits', 2);
    const grouping = doc.createElement('input');
    grouping.type = 'checkbox';
    grouping.checked = true;
    const groupingLabel = doc.createElement('label');
    groupingLabel.append(grouping, ' Use grouping');
    const sortButton = doc.createElement('button');
    sortButton.type = 'button';
    sortButton.textContent = 'Sort by revenue';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Revenue order');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Metrics');
    let sorted = false;

    const update = () => {
      const max = Math.max(0, Math.min(20, Number(maxFd.el.value) || 0));
      const min = Math.min(max, Math.max(0, Number(minFd.el.value) || 0));
      const common = {
        locale: locale.el.value,
        negativeStyle: negative.el.value as NegativeStyle,
      };
      const units = createNumberColumn({
        ...common,
        numberFormat: {
          useGrouping: grouping.checked,
          notation: notation.el.value as Intl.NumberFormatOptions['notation'],
        },
      });
      const revenue = createNumberColumn({
        ...common,
        numberFormat: {
          minimumFractionDigits: min,
          maximumFractionDigits: max,
          useGrouping: grouping.checked,
          notation: notation.el.value as Intl.NumberFormatOptions['notation'],
        },
      });
      const growth = createNumberColumn({
        ...common,
        numberFormat: { style: 'percent', maximumFractionDigits: 1 },
      });
      const rows = sorted ? revenue.sort(metrics, (m) => m.revenue) : metrics;
      const head = doc.createElement('tr');
      for (const [name, col] of [
        ['Region', undefined],
        ['Units', units],
        ['Revenue', revenue],
        ['Growth', growth],
      ] as const) {
        const th = doc.createElement('th');
        th.scope = 'col';
        th.textContent = name;
        th.style.textAlign = col?.getHeaderAlign() ?? 'left';
        head.append(th);
      }
      const body = rows.map((m) => {
        const tr = doc.createElement('tr');
        const name = doc.createElement('td');
        name.textContent = m.name;
        tr.append(name);
        for (const [col, value] of [
          [units, m.units],
          [revenue, m.revenue],
          [growth, m.growth],
        ] as const) {
          const td = doc.createElement('td');
          col.renderCell(td, value);
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
      status.textContent = rows
        .map((m) => (m.revenue === null ? 'empty' : String(m.revenue)))
        .join(', ');
    };
    sortButton.addEventListener('click', () => {
      sorted = true;
      update();
    });
    for (const el of [
      locale.el,
      notation.el,
      negative.el,
      grouping,
      minFd.el,
      maxFd.el,
    ])
      el.addEventListener('change', update);
    target.append(
      locale.wrap,
      notation.wrap,
      negative.wrap,
      minFd.wrap,
      maxFd.wrap,
      groupingLabel,
      sortButton,
      status,
      table,
    );
    update();
  },
} satisfies Example;
