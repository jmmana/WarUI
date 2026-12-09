import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A10-F11',
  title: 'Multi-selection',
  description: 'Ctrl or Cmd click adds bars.',
  expectedBehavior: 'Several bars stay outlined.',
  code: "  selectionMode: 'multiple', selectedKeys: ['Jan|Value', 'Mar|Value'], onEvent: 'war-selection-change',",
  props: {
    selectionMode: 'multiple',
    selectedKeys: ['Jan|Value', 'Mar|Value'],
    onEvent: 'war-selection-change',
  },
});
