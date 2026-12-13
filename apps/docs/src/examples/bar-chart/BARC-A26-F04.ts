import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A26-F04',
  title: 'Web Component events, slots and CSS parts',
  description:
    'The custom element exposes events, slots and parts for styling from outside.',
  expectedBehavior: 'Parts are styled from the page and events bubble.',
  code: '  // war-bar-chart::part(bar) { }',
  props: {
    data: [
      { m: 'Q1', a: 20 },
      { m: 'Q2', a: 25 },
    ],
    categoryKey: 'm',
    valueKey: 'a',
  },
});
