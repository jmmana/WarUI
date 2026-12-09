import { barChartExample, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A11-F07',
  title: 'Reset zoom',
  description:
    'A reset button appears once the view differs; double-click resets too.',
  expectedBehavior: 'Press + then the reset button.',
  code: "  data: days, zoom: { enabled: true, buttons: true, visibleCategories: 18 }, onEvent: 'war-viewport-change',",
  props: {
    data: days,
    zoom: { enabled: true, buttons: true, visibleCategories: 18 },
    onEvent: 'war-viewport-change',
  },
});
