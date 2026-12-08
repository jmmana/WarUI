import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A14-F25',
  title: 'Large data degrade',
  description: 'Motion is reduced as bar count grows.',
  expectedBehavior:
    'Above the threshold stagger is dropped and the event is logged.',
  code: "  onEvent: 'war-animation-degrade', animation: { threshold: 20, stagger: 40 }, data: days,",
  props: {
    onEvent: 'war-animation-degrade',
    animation: { threshold: 20, stagger: 40 },
    data: days,
  },
});
