import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F09',
  title: 'Text-Only Labels by Default',
  description: 'Labels are always text.',
  expectedBehavior:
    'The markup in the category names is shown literally and never runs.',
  code: "  data: [{ month: '<img src=x onerror=alert(1)>', sales: 40 }, { month: '<b>bold?</b>', sales: 60 }], showValues: true,",
  props: {
    data: [
      { month: '<img src=x onerror=alert(1)>', sales: 40 },
      { month: '<b>bold?</b>', sales: 60 },
    ],
    showValues: true,
  },
});
