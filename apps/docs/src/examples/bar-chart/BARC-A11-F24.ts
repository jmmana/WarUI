import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F24',
  title: 'Large datasets: virtualization and zoom-out aggregation',
  description:
    'Zoomed out, bars merge into range buckets; zooming in shows raw bars.',
  expectedBehavior:
    'Zoomed out the chart shows buckets labelled as ranges; at minPixelsPerBar the raw values appear.',
  code: "  aggregation: { enabled: true, method: 'max', minPixelsPerBar: 6 }",
  props: {
    data: Array.from({ length: 2000 }, (_, i) => ({
      label: `d${i + 1}`,
      value: Math.round(50 + 40 * Math.sin(i / 40) + (i % 17)),
    })),
    categoryKey: 'label',
    valueKey: 'value',
    zoom: { enabled: true, buttons: true },
    aggregation: { enabled: true, method: 'max', minPixelsPerBar: 6 },
    virtualization: { enabled: true, buffer: 10 },
  },
});
