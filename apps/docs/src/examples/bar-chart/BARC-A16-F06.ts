import { barChartExample, mixed } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A16-F06',
  title: 'Diverging scale',
  description: 'Two hues around a midpoint.',
  expectedBehavior: 'Values below zero lean one way, above the other.',
  code: "  encoding: { scale: { type: 'diverging', mid: 0, symmetric: true, colors: ['token:danger', 'token:surface', 'token:success'] }, legend: true }, data: mixed,",
  props: {
    encoding: {
      scale: {
        type: 'diverging',
        mid: 0,
        symmetric: true,
        colors: ['token:danger', 'token:surface', 'token:success'],
      },
      legend: true,
    },
    data: mixed,
  },
});
