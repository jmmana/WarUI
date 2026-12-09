import {
  barChartExample,
  twoSeries,
  note,
  button,
  days,
  stateToUrlParams,
  urlParamsToState,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F15',
  title: 'URL Param Helpers',
  description: 'State as readable query parameters.',
  expectedBehavior:
    'Interactions update the address below; pasting one restores the view.',
  code: "  series: twoSeries, legend: true, data: days, categoryKey: 'month', zoom: { enabled: true, buttons: true },\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Show URL', () => log(`?${stateToUrlParams(chart.getState())}`));\n    button(target, 'Open ?bc.hide=Costs&bc.zoom=2..8', () => chart.setState(urlParamsToState('bc.hide=Costs&bc.zoom=2..8')));\n  },",
  props: {
    series: twoSeries,
    legend: true,
    data: days,
    categoryKey: 'month',
    zoom: { enabled: true, buttons: true },
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Show URL', () =>
        log(`?${stateToUrlParams(chart.getState())}`),
      );
      button(target, 'Open ?bc.hide=Costs&bc.zoom=2..8', () =>
        chart.setState(urlParamsToState('bc.hide=Costs&bc.zoom=2..8')),
      );
    },
  },
});
