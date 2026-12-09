import {
  barChartExample,
  twoSeries,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F04',
  title: 'Automatic Theme from System Preference',
  description: '`theme: auto` follows the system preference.',
  expectedBehavior:
    'Changing the system (or the simulated preference) recolors the chart and fires `war-theme-change`.',
  code: "  series: twoSeries, appearance: { theme: 'auto' }, onEvent: 'war-theme-change',\n  setup: (chart, target) => {\n    const media = new EventTarget() as EventTarget & { matches: boolean };\n    media.matches = false;\n    button(target, 'Simulate system dark/light', () => {\n      media.matches = !media.matches;\n      media.dispatchEvent(new Event('change'));\n    });\n    chart.appearance = { theme: 'auto', preference: media as MediaQueryList };\n    button(target, 'Explicit light', () => (chart.appearance = { theme: 'light' }));\n  },",
  props: {
    series: twoSeries,
    appearance: { theme: 'auto' },
    onEvent: 'war-theme-change',
    setup: (chart, target) => {
      const media = new EventTarget() as EventTarget & { matches: boolean };
      media.matches = false;
      button(target, 'Simulate system dark/light', () => {
        media.matches = !media.matches;
        media.dispatchEvent(new Event('change'));
      });
      chart.appearance = { theme: 'auto', preference: media as MediaQueryList };
      button(
        target,
        'Explicit light',
        () => (chart.appearance = { theme: 'light' }),
      );
    },
  },
});
