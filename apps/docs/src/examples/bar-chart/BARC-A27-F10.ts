import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A27-F10',
  title: 'Plugin Registration: Global and Per-Instance',
  description: 'Plugins per chart or registered for all.',
  expectedBehavior: 'The watermark follows the toggle.',
  code: "  plugins: [{ id: 'watermark', draw: ({ plot }) => {\n    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');\n    text.setAttribute('x', String(plot.x + 8));\n    text.setAttribute('y', String(plot.y + 16));\n    text.textContent = 'DRAFT';\n    return [text];\n  } }],\n  setup: (chart, target) => button(target, 'Toggle watermark', () => (chart.pluginOptions = chart.pluginOptions?.watermark === false ? {} : { watermark: false })),",
  props: {
    plugins: [
      {
        id: 'watermark',
        draw: ({ plot }) => {
          const text = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'text',
          );
          text.setAttribute('x', String(plot.x + 8));
          text.setAttribute('y', String(plot.y + 16));
          text.textContent = 'DRAFT';
          return [text];
        },
      },
    ],
    setup: (chart, target) =>
      button(
        target,
        'Toggle watermark',
        () =>
          (chart.pluginOptions =
            chart.pluginOptions?.watermark === false
              ? {}
              : { watermark: false }),
      ),
  },
});
