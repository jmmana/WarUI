import { barChartExample, note, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F16',
  title: 'Sanitized SVG and PNG Image Export',
  description: 'Exported images carry text as text.',
  expectedBehavior:
    'The exported SVG has no script, handler or injected element.',
  code: "  data: [{ month: '<script>alert(1)</script>', sales: 40 }],\n  setup: (chart, target) => {\n    const log = note(target);\n    button(target, 'Check SVG export', () => {\n      const doc = new DOMParser().parseFromString(chart.toSVG(), 'image/svg+xml');\n      log(`script elements: ${doc.getElementsByTagName('script').length}`);\n    });\n  },",
  props: {
    data: [{ month: '<script>alert(1)</script>', sales: 40 }],
    setup: (chart, target) => {
      const log = note(target);
      button(target, 'Check SVG export', () => {
        const doc = new DOMParser().parseFromString(
          chart.toSVG(),
          'image/svg+xml',
        );
        log(`script elements: ${doc.getElementsByTagName('script').length}`);
      });
    },
  },
});
