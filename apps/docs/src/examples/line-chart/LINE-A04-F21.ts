import { button, lineChartExample } from '../../lib/line-chart-example.js';

export default lineChartExample({
  featureId: 'LINE-A04-F21',
  title: 'Fill custom properties',
  description:
    'Override --war-line-area-color-N, --war-line-area-opacity or --war-line-band-color in CSS, or set theme.area; explicit options win. In the default dark theme on its surface colour, the eight series colours of line and band outlines are 9.3:1 to 12.6:1; a fill alone at 0.2 opacity is 1.5:1 to 1.7:1, so give a fill that carries meaning a line or outline.',
  expectedBehavior: 'The fill reads the custom property first.',
  code: '  /* --war-line-area-color-1, --war-line-area-opacity */',
  props: {
    series: [{ yField: 'net', name: 'Net', area: true }],
    setup: (chart, target) => {
      button(target, 'Toggle theme.area', () => {
        chart.theme =
          typeof chart.theme === 'string'
            ? { area: { opacity: 0.5, colors: ['var(--war-color-success)'] } }
            : 'auto';
      });
      button(target, 'Light or dark', () => {
        const root = target.ownerDocument.documentElement;
        root.dataset['warTheme'] =
          root.dataset['warTheme'] === 'dark' ? 'light' : 'dark';
      });
    },
  },
});
