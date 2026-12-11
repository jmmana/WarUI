import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F24',
  title: 'Per-series layout mixing',
  description:
    'Three stacked product series plus a Plan series drawn as an overlay of the same stack.',
  expectedBehavior:
    'An overlay series takes the slot of the stack it overlays and adds nothing to its total. widthRatio narrows it.',
  code: "  series: [{ key: 'a', stack: 's' }, { key: 'b', stack: 's' }, { key: 'plan', stack: 's', layoutRole: 'overlay', widthRatio: 0.5, zIndex: 2 }],",
  props: {
    data: [
      { m: 'Q1', a: 20, b: 30, plan: 60 },
      { m: 'Q2', a: 25, b: 35, plan: 55 },
    ],
    categoryKey: 'm',
    series: [
      { key: 'a', stack: 's' },
      { key: 'b', stack: 's' },
      {
        key: 'plan',
        stack: 's',
        layoutRole: 'overlay',
        widthRatio: 0.5,
        zIndex: 2,
      },
    ],
  },
});
