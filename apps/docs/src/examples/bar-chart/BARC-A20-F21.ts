import { barChartExample, many } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A20-F21',
  title: 'Level of detail',
  description: 'Level of detail.',
  expectedBehavior: 'Fewer rows are shown individually, many are grouped.',
  code: "  data: many(900), pipeline: { lod: { levels: [1, 7, 30], reducer: 'mean' } }, onEvent: 'war-level-change', buttons: [['40 rows', (c) => { c.data = many(40); }], ['900 rows', (c) => { c.data = many(900); }]],",
  props: {
    data: many(900),
    pipeline: { lod: { levels: [1, 7, 30], reducer: 'mean' } },
    onEvent: 'war-level-change',
    buttons: [
      [
        '40 rows',
        (c) => {
          c.data = many(40);
        },
      ],
      [
        '900 rows',
        (c) => {
          c.data = many(900);
        },
      ],
    ],
  },
});
