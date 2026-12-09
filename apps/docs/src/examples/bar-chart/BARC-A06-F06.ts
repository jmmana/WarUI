import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A06-F06',
  title: 'Threshold severities',
  description: 'Threshold severities.',
  expectedBehavior: 'Info, warning and critical lines use theme colors.',
  code: "  referenceLines: [{ id: 'i', value: 30, severity: 'info', label: { text: 'Floor' } }, { id: 'w', value: 60, severity: 'warning', label: { text: 'Watch' } }, { id: 'c', value: 85, severity: 'critical', label: { text: 'Limit' } }],",
  props: {
    referenceLines: [
      { id: 'i', value: 30, severity: 'info', label: { text: 'Floor' } },
      { id: 'w', value: 60, severity: 'warning', label: { text: 'Watch' } },
      { id: 'c', value: 85, severity: 'critical', label: { text: 'Limit' } },
    ],
  },
});
