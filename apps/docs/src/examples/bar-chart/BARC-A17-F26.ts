import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A17-F26',
  title: 'Sonified series playback',
  description: 'Play the whole series as sound, with pause and stop.',
  expectedBehavior: 'Focus walks the bars while each value is reported.',
  code: "  setup: (chart, target) => {\n    const log = note(target);\n    chart.accessibility = { sonification: { step: 400, onSonify: (p) => log(`${p.source}: ${p.value}`) } };\n    button(target, 'Play', () => chart.playSeries());\n    button(target, 'Pause', () => chart.pauseSeries());\n    button(target, 'Stop', () => chart.stopSeries());\n  },",
  props: {
    setup: (chart, target) => {
      const log = note(target);
      chart.accessibility = {
        sonification: {
          step: 400,
          onSonify: (p) => log(`${p.source}: ${p.value}`),
        },
      };
      button(target, 'Play', () => chart.playSeries());
      button(target, 'Pause', () => chart.pauseSeries());
      button(target, 'Stop', () => chart.stopSeries());
    },
  },
});
