import {
  barChartExample,
  sanitizeChartHtml,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F12',
  title: 'Pluggable Custom Sanitizer',
  description: 'Plug in your own sanitizer.',
  expectedBehavior: 'The custom one keeps only text.',
  code: "  setup: (_, target) => {\n    const sanitizer = (html: string) => {\n      const fragment = target.ownerDocument.createDocumentFragment();\n      fragment.append(new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '');\n      return fragment;\n    };\n    const box = target.ownerDocument.createElement('div');\n    box.append(sanitizeChartHtml('<b>only</b> <i>text</i>', { sanitizer }));\n    target.append(box);\n  },",
  props: {
    setup: (_, target) => {
      const sanitizer = (html: string) => {
        const fragment = target.ownerDocument.createDocumentFragment();
        fragment.append(
          new DOMParser().parseFromString(html, 'text/html').body.textContent ??
            '',
        );
        return fragment;
      };
      const box = target.ownerDocument.createElement('div');
      box.append(sanitizeChartHtml('<b>only</b> <i>text</i>', { sanitizer }));
      target.append(box);
    },
  },
});
