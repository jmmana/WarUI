import {
  barChartExample,
  sanitizeChartHtml,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F10',
  title: 'Sanitized HTML Tooltip Templates',
  description: '`sanitizeChartHtml` cleans HTML for rich tooltips.',
  expectedBehavior: 'Formatting survives; the script, handler and link do not.',
  code: '  tooltipOptions: { render: ({ category }) => sanitizeChartHtml(`<strong>${category}</strong> <img src=x onerror=alert(1)><script>alert(2)</script><em onclick="alert(3)">details</em>`) },',
  props: {
    tooltipOptions: {
      render: ({ category }) =>
        sanitizeChartHtml(
          `<strong>${category}</strong> <img src=x onerror=alert(1)><script>alert(2)</script><em onclick="alert(3)">details</em>`,
        ),
    },
  },
});
