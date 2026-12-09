import {
  barChartExample,
  note,
  button,
  days,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F04',
  title: 'Controlled Zoom Range',
  description: 'The parent owns the zoom window, in categories.',
  expectedBehavior:
    'Wheel or button zoom proposes a window that the parent applies; it survives resizing.',
  code: "  data: days, zoom: { enabled: true, controlled: true, buttons: true, wheelModifier: 'none' }, viewport: { start: 0, end: 12 },\n  setup: (chart, target) => {\n    const log = note(target, 'window 0..12');\n    chart.addEventListener('war-viewport-change', (event) => {\n      const { viewport } = (event as CustomEvent).detail;\n      chart.viewport = viewport;\n      log(`window ${viewport.start}..${viewport.end}`);\n    });\n    button(target, 'Last 8', () => (chart.viewport = { start: 28, end: 36 }));\n  },",
  props: {
    data: days,
    zoom: {
      enabled: true,
      controlled: true,
      buttons: true,
      wheelModifier: 'none',
    },
    viewport: { start: 0, end: 12 },
    setup: (chart, target) => {
      const log = note(target, 'window 0..12');
      chart.addEventListener('war-viewport-change', (event) => {
        const { viewport } = (event as CustomEvent).detail;
        chart.viewport = viewport;
        log(`window ${viewport.start}..${viewport.end}`);
      });
      button(target, 'Last 8', () => (chart.viewport = { start: 28, end: 36 }));
    },
  },
});
