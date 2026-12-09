import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A02-F10',
  title: 'Centered diverging stacks (Likert)',
  description: 'Disagreement extends left of the centre, agreement right.',
  expectedBehavior: 'The neutral segment straddles the centre line.',
  code: "  layout: 'stacked', orientation: 'horizontal', stackOffset: 'centered', neutralSplit: true,\n  series: [{ key: 'no', divergeSide: 'negative' }, { key: 'mid', divergeSide: 'neutral' }, { key: 'yes', divergeSide: 'positive' }],",
  props: {
    data: [
      { month: 'Q1 Pay', no: 20, mid: 30, yes: 50 },
      { month: 'Q2 Tools', no: 40, mid: 20, yes: 40 },
      { month: 'Q3 Team', no: 10, mid: 15, yes: 75 },
    ],
    orientation: 'horizontal',
    layout: 'stacked',
    stackOffset: 'centered',
    neutralSplit: true,
    series: [
      { key: 'no', label: 'Disagree', divergeSide: 'negative' },
      { key: 'mid', label: 'Neutral', divergeSide: 'neutral' },
      { key: 'yes', label: 'Agree', divergeSide: 'positive' },
    ],
  },
});
