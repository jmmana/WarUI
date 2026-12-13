import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F23',
  title: 'Synchronized tooltips across charts',
  description:
    'Two charts of one group show the same category when either is hovered.',
  expectedBehavior:
    'Hovering a bar in one chart opens the tooltip of the same category in the other.',
  code: "  sync: { group: 'sales', match: 'categoryKey', showTooltips: true },",
  props: {
    data: [
      { month: 'Jan', sales: 42 },
      { month: 'Feb', sales: 78 },
      { month: 'Mar', sales: 61 },
    ],
    sync: { group: 'sales-sync', match: 'categoryKey', showTooltips: true },
    setup(chart: HTMLElement, target: HTMLElement) {
      const twin = target.ownerDocument.createElement(
        'war-bar-chart',
      ) as HTMLElement & Record<string, unknown>;
      Object.assign(twin, {
        data: [
          { month: 'Jan', costs: 20 },
          { month: 'Feb', costs: 31 },
          { month: 'Mar', costs: 48 },
        ],
        categoryKey: 'month',
        valueKey: 'costs',
        label: 'Costs',
        sync: { group: 'sales-sync', match: 'categoryKey', showTooltips: true },
      });
      twin.style.width = '100%';
      target.append(twin);
      void chart;
    },
  },
});
