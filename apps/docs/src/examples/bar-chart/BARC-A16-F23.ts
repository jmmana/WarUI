import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F23',
  title: 'Interactive threshold editing',
  description:
    'thresholdLines makes recoloring reference lines editable by drag or arrow keys.',
  expectedBehavior:
    'Drag the line or focus it and use the arrows; bars recolor live and threshold events fire.',
  code: "  referenceLines: [{ id: 'target', value: 60, colorBars: true }], thresholdLines: { editable: true, step: 5, snap: false }, onEvent: 'war-threshold-change-end'",
  props: {
    data: [
      { month: 'Jan', sales: 40 },
      { month: 'Feb', sales: 80 },
      { month: 'Mar', sales: 65 },
      { month: 'Apr', sales: 55 },
    ],
    referenceLines: [
      {
        id: 'target',
        value: 60,
        colorBars: true,
        severity: 'warning',
        label: { text: 'Target' },
      },
    ],
    thresholdLines: { editable: true, step: 5, snap: false },
    onEvent: 'war-threshold-change-end',
  },
});
