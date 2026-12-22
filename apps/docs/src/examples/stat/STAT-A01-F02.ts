import type { Example } from '../../lib/examples.js';

const RESULTS: Record<string, { columns: string[]; rows: unknown[][] }> = {
  total: { columns: ['sales', 'previous_sales'], rows: [['1284', '1150']] },
  months: {
    columns: ['month', 'sales'],
    rows: [['2026-08', 9], ['2026-09', 14], ['2026-10', 12]],
  },
  cities: {
    columns: ['city', 'sales'],
    rows: [['Bogotá', 42], ['Cali', 17], ['Medellín', 35]],
  },
  names: { columns: ['city', 'owner'], rows: [['Cali', 'Ana']] },
};

const code = `import { suggestChart } from '@warlockcode/warui/components/chart-kit/chart-suggest';

const { view, comparisons } = suggestChart(['sales', 'previous_sales'], [['1284', '1150']]);
// view: 'kpi', comparisons: [{ current: 0, previous: 1 }]`;

const example: Example = {
  featureId: 'STAT-A01-F02',
  title: 'View suggested from the data',
  description:
    'suggestChart reads columns and rows and says whether a KPI, a line, bars or a table fits. It loads no chart and no element.',
  expectedBehavior:
    'One number gives a KPI with its change, dates give a line, a few categories give bars and text only gives the table.',
  element: 'war-stat',
  status: 'stable',
  controls: [
    {
      name: 'result',
      label: 'Query result',
      type: 'select',
      default: 'total',
      options: [
        { value: 'total', label: 'One total and its previous value' },
        { value: 'months', label: 'Sales per month' },
        { value: 'cities', label: 'Sales per city' },
        { value: 'names', label: 'Text only' },
      ],
    },
  ],
  sources: { html: code, react: code, angular: code, vue: code, blazor: code },
  async render(target, values) {
    const { suggestChart } = await import(
      '@warlockcode/warui/components/chart-kit/chart-suggest'
    );
    await import('@warlockcode/warui/components/stat/war-stat');
    const result = RESULTS[String(values.result)] ?? RESULTS.total!;
    const suggestion = suggestChart(result.columns, result.rows);
    const document = target.ownerDocument;
    const summary = document.createElement('p');
    summary.textContent = `Suggested view: ${suggestion.view}. Also: ${
      suggestion.alternatives.join(', ') || 'none'
    }.`;
    target.replaceChildren(summary);
    if (suggestion.view !== 'kpi') return;
    const [measure] = suggestion.measureColumns;
    const [pair] = suggestion.comparisons;
    const element = document.createElement('war-stat');
    Object.assign(element, {
      label: result.columns[measure!],
      value: result.rows[0]![measure!],
      previous: pair && result.rows[0]![pair.previous],
    });
    target.append(element);
    await element.updateComplete;
  },
};

export default example;
