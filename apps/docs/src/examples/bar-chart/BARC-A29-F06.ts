import {
  barChartExample,
  twoSeries,
  note,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A29-F06',
  title: 'Strict CSP Rendering Without eval',
  description: 'The chart never evaluates strings as code.',
  expectedBehavior: 'The violation counter for `eval` stays at zero.',
  code: "  series: twoSeries, toolbar: true,\n  setup: (_, target) => {\n    const log = note(target, 'eval violations: 0');\n    let count = 0;\n    target.ownerDocument.addEventListener('securitypolicyviolation', (e) => e.blockedURI === 'eval' && log(`eval violations: ${++count}`));\n  },",
  props: {
    series: twoSeries,
    toolbar: true,
    setup: (_, target) => {
      const log = note(target, 'eval violations: 0');
      let count = 0;
      target.ownerDocument.addEventListener(
        'securitypolicyviolation',
        (e) => e.blockedURI === 'eval' && log(`eval violations: ${++count}`),
      );
    },
  },
});
