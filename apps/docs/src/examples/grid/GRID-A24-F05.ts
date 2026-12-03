import { createNumberFormatting } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const fmt = createNumberFormatting({
  locale: 'en-US',
  columns: [{ id: 'quantity' }, { id: 'ratio', numberFormat: { style: 'percent' } }],
});
fmt.renderCell('quantity', cell, 1234567.89);`;

const rows = [
  {
    quantity: 1234567.89,
    ratio: 0.4567,
    population: 8000000000,
    distance: 42.195,
  },
  { quantity: 1500, ratio: 0.05, population: 1400000, distance: 1000 },
  { quantity: -0, ratio: 1, population: 330000000, distance: 7.5 },
];

export default {
  featureId: 'GRID-A24-F05',
  title: 'Locale-aware number formatting',
  description:
    'Format numbers with Intl.NumberFormat using a grid or column locale.',
  expectedBehavior:
    'All number cells are reformatted live. Sorting still orders numerically.',
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: ['en-US', 'de-CH', 'hi-IN', 'fr-FR', 'ar-SA'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'minFraction',
      label: 'Minimum fraction digits',
      type: 'number',
      default: 0,
      min: 0,
      max: 6,
    },
    {
      name: 'maxFraction',
      label: 'Maximum fraction digits',
      type: 'number',
      default: 2,
      min: 0,
      max: 6,
    },
    {
      name: 'notation',
      label: 'Notation',
      type: 'select',
      default: 'standard',
      options: ['standard', 'compact', 'scientific', 'engineering'].map(
        (value) => ({ value, label: value }),
      ),
    },
    {
      name: 'grouping',
      label: 'Use grouping',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createNumberFormatting',
      description: 'Creates locale-aware number display helpers.',
    },
    {
      kind: 'Property',
      name: 'numberFormat',
      description: 'Intl.NumberFormatOptions of a column.',
    },
    {
      kind: 'Property',
      name: 'locale',
      description: 'Per-column locale override.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const min = Number(values.minFraction);
    const max = Math.max(Number(values.maxFraction), min);
    const fmt = createNumberFormatting({
      locale: String(values.locale),
      columns: [
        {
          id: 'quantity',
          numberFormat: {
            minimumFractionDigits: min,
            maximumFractionDigits: max,
            notation: String(
              values.notation,
            ) as Intl.NumberFormatOptions['notation'],
            useGrouping: values.grouping === true,
          },
        },
        { id: 'ratio', numberFormat: { style: 'percent' } },
        { id: 'population', numberFormat: { notation: 'compact' } },
        {
          id: 'distance',
          numberFormat: { style: 'unit', unit: 'kilometer' },
        },
      ],
    });
    const ids = ['quantity', 'ratio', 'population', 'distance'] as const;
    let data = [...rows];
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Numbers');
    const head = table.createTHead().insertRow();
    for (const id of ids) {
      const th = doc.createElement('th');
      th.scope = 'col';
      th.textContent = id;
      head.append(th);
    }
    const body = table.createTBody();
    const paint = () => {
      body.replaceChildren();
      for (const row of data) {
        const tr = body.insertRow();
        for (const id of ids) fmt.renderCell(id, tr.insertCell(), row[id]);
      }
    };
    paint();
    const sort = action(doc, 'Sort by quantity', () => {
      data = fmt.sort(rows, (r) => r.quantity);
      paint();
    });
    target.append(sort, table);
  },
} satisfies Example;
