import {
  barChartExample,
  note,
  button,
  twin,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F04',
  title: 'Container-Based Breakpoints',
  description: 'Named breakpoints measured on the container or the viewport.',
  expectedBehavior: 'Each chart reports its own breakpoint.',
  code: "  responsive: { breakpoints: [{ name: 'xs', maxWidth: 360 }, { name: 'md', maxWidth: 900 }] },\n  setup: (chart, target) => {\n    const small = twin(target, { width: 300, responsive: { breakpoints: [{ name: 'xs', maxWidth: 360 }, { name: 'md', maxWidth: 900 }] } });\n    const log = note(target);\n    button(target, 'Read', () => log(`panel: ${chart.getActiveBreakpoint()}, card: ${small.getActiveBreakpoint()}`));\n  },",
  props: {
    responsive: {
      breakpoints: [
        { name: 'xs', maxWidth: 360 },
        { name: 'md', maxWidth: 900 },
      ],
    },
    setup: (chart, target) => {
      const small = twin(target, {
        width: 300,
        responsive: {
          breakpoints: [
            { name: 'xs', maxWidth: 360 },
            { name: 'md', maxWidth: 900 },
          ],
        },
      });
      const log = note(target);
      button(target, 'Read', () =>
        log(
          `panel: ${chart.getActiveBreakpoint()}, card: ${small.getActiveBreakpoint()}`,
        ),
      );
    },
  },
});
