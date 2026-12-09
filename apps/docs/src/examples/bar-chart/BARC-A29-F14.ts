import {
  barChartExample,
  note,
  safeLinkUrl,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F14',
  title: 'Safe URL Handling for Clickable Bars',
  description: 'Check links of clickable bars with `safeLinkUrl`.',
  expectedBehavior: 'Clicking shows the URL, or that it was refused.',
  code: "  data: [{ month: 'Docs', sales: 40, url: '/components' }, { month: 'Evil', sales: 60, url: 'javascript:alert(1)' }],\n  setup: (chart, target) => {\n    const log = note(target, 'click a bar');\n    chart.addEventListener('war-bar-click', (event) => {\n      const { url } = (event as CustomEvent).detail.datum as { url: string };\n      log(safeLinkUrl(url) ?? `refused: ${url}`);\n    });\n  },",
  props: {
    data: [
      { month: 'Docs', sales: 40, url: '/components' },
      { month: 'Evil', sales: 60, url: 'javascript:alert(1)' },
    ],
    setup: (chart, target) => {
      const log = note(target, 'click a bar');
      chart.addEventListener('war-bar-click', (event) => {
        const { url } = (event as CustomEvent).detail.datum as { url: string };
        log(safeLinkUrl(url) ?? `refused: ${url}`);
      });
    },
  },
});
