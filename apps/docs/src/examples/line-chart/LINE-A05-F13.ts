import { lineChartExample, note } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A05-F13',
  title: 'Click to select points',
  description: 'Click selects, multiple mode.',
  expectedBehavior: 'Clicked points get a selected ring.',
  code: "  markers: { selection: 'multiple' },",
  props: {
    series: [{ yField: 'net', name: 'Net' }],
    markers: { size: 8, selection: 'multiple' },
    setup: (chart, target) => {
      const out = note(target, 'Selected: none');
      chart.addEventListener('war-selection-change', (e) =>
        out('Selected: ' + (e as CustomEvent).detail.points.length),
      );
    },
  },
});
