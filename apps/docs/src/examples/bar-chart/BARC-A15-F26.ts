import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F26',
  title: 'Export and Print Theming',
  description:
    'Export in another theme without changing the screen; print styles hide controls.',
  expectedBehavior:
    'The preview shows the dark image while the chart stays light.',
  code: "  appearance: { theme: 'light' },\n  setup: (chart, target) => {\n    const image = target.ownerDocument.createElement('img');\n    image.alt = 'Exported chart';\n    image.style.maxWidth = '100%';\n    for (const theme of ['light', 'dark', 'high-contrast'] as const)\n      button(target, `Export ${theme}`, async () => {\n        const blob = await chart.exportImage('svg', { theme });\n        image.src = `data:image/svg+xml,${encodeURIComponent(await blob.text())}`;\n      });\n    target.append(image);\n  },",
  props: {
    appearance: { theme: 'light' },
    setup: (chart, target) => {
      const image = target.ownerDocument.createElement('img');
      image.alt = 'Exported chart';
      image.style.maxWidth = '100%';
      for (const theme of ['light', 'dark', 'high-contrast'] as const)
        button(target, `Export ${theme}`, async () => {
          const blob = await chart.exportImage('svg', { theme });
          image.src = `data:image/svg+xml,${encodeURIComponent(await blob.text())}`;
        });
      target.append(image);
    },
  },
});
