import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A09-F03',
  title: 'Tooltip formatting',
  description: 'Format the tooltip heading and value.',
  expectedBehavior: 'Hover a bar to see dollars.',
  code: '  tooltipFormatter: (v) => `$${v}`,\n  tooltipLabelFormatter: (c) => `Month ${c}`,',
  props: {
    tooltipFormatter: (v: number) => `$${v}`,
    tooltipLabelFormatter: (c: string) => `Month ${c}`,
  },
});
