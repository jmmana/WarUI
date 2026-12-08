import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F07',
  title: 'Histogram binning',
  description: 'Histogram binning.',
  expectedBehavior: '2000 raw values become a histogram.',
  code: "  data: many(2000), pipeline: { binning: { strategy: 'sturges' } }, onEvent: 'war-bin', buttons: [['20 bins', (c) => { c.pipeline = { binning: { strategy: 'count', count: 20 } }; }], ['Freedman-Diaconis', (c) => { c.pipeline = { binning: { strategy: 'freedman-diaconis' } }; }]],",
  props: {
    data: many(2000),
    pipeline: { binning: { strategy: 'sturges' } },
    onEvent: 'war-bin',
    buttons: [
      [
        '20 bins',
        (c) => {
          c.pipeline = { binning: { strategy: 'count', count: 20 } };
        },
      ],
      [
        'Freedman-Diaconis',
        (c) => {
          c.pipeline = { binning: { strategy: 'freedman-diaconis' } };
        },
      ],
    ],
  },
});
