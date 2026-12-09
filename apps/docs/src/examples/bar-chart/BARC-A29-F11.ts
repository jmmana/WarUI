import {
  barChartExample,
  note,
  sanitizeChartHtml,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F11',
  title: 'Configurable Sanitizer Allowlist',
  description: 'Choose the allowed elements and attributes.',
  expectedBehavior:
    'Only `b` and `title` survive; unsafe names cannot be allowed.',
  code: "  setup: (_, target) => {\n    const box = target.ownerDocument.createElement('div');\n    box.append(sanitizeChartHtml('<b title=\"kept\">bold</b> <i>italic removed</i><script>x</script>', { tags: ['b', 'script'], attributes: ['title', 'onclick'] }));\n    target.append(box);\n    note(target, box.innerHTML);\n  },",
  props: {
    setup: (_, target) => {
      const box = target.ownerDocument.createElement('div');
      box.append(
        sanitizeChartHtml(
          '<b title="kept">bold</b> <i>italic removed</i><script>x</script>',
          { tags: ['b', 'script'], attributes: ['title', 'onclick'] },
        ),
      );
      target.append(box);
      note(target, box.innerHTML);
    },
  },
});
