import {
  button,
  lineChartExample,
  note,
} from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F23',
  title: 'Emphasised fills',
  description:
    'Hover, tap or focus a series to raise its fill and dim the rest.',
  expectedBehavior: 'Other fills fade; leaving restores every opacity.',
  code: '  emphasis: { dimOpacity: 0.1, activeOpacity: 0.6 },',
  props: {
    series: [
      { id: 'net', yField: 'net', name: 'Net', area: true },
      { id: 'cost', yField: 'cost', name: 'Cost', area: true },
    ],
    setup: (chart, target) => {
      const say = note(target);
      chart.emphasis = { dimOpacity: 0.1, activeOpacity: 0.6 };
      chart.addEventListener('war-series-focus', (event) => {
        const { seriesId } = (event as CustomEvent<{ seriesId: string | null }>)
          .detail;
        say(seriesId ? `In focus: ${seriesId}` : 'No series in focus');
      });
      button(target, 'Toggle emphasis', () => {
        const enabled = chart.emphasis?.enabled === false;
        chart.emphasis = { ...chart.emphasis, enabled };
      });
      button(target, 'Dim more or less', () => {
        const dimOpacity = chart.emphasis?.dimOpacity === 0.1 ? 0.5 : 0.1;
        chart.emphasis = { ...chart.emphasis, dimOpacity };
      });
      button(target, 'Stronger or softer focus', () => {
        const activeOpacity = chart.emphasis?.activeOpacity === 0.6 ? 0.9 : 0.6;
        chart.emphasis = { ...chart.emphasis, activeOpacity };
      });
    },
  },
});
