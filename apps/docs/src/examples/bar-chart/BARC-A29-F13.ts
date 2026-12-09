import {
  barChartExample,
  note,
  sanitizeChartHtml,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F13',
  title: 'Sanitization Event Reporting',
  description: 'Each removal is reported.',
  expectedBehavior: 'The list names every element and attribute dropped.',
  code: '  setup: (_, target) => {\n    const removed: string[] = [];\n    sanitizeChartHtml(\'<a href="javascript:x">x</a><span onclick="x" class="ok">y</span>\', { onRemove: (r) => removed.push(`${r.type} ${r.name}`) });\n    note(target, removed.join(\'\\n\'));\n  },',
  props: {
    setup: (_, target) => {
      const removed: string[] = [];
      sanitizeChartHtml(
        '<a href="javascript:x">x</a><span onclick="x" class="ok">y</span>',
        { onRemove: (r) => removed.push(`${r.type} ${r.name}`) },
      );
      note(target, removed.join('\n'));
    },
  },
});
