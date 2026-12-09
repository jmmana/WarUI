import { barChartExample, button } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A19-F25',
  title: 'ResizeObserver Loop Safety in Flex and Grid Parents',
  description: 'Growing resize loops are stopped and reported.',
  expectedBehavior:
    'The width follows the container; a runaway parent raises `war-layout-loop`.',
  code: "  responsive: { maxIterations: 5 }, onEvent: 'war-layout-loop',\n  setup: (chart, target) => {\n    const box = chart.parentElement!;\n    button(target, 'Simulate a runaway parent', () => {\n      let width = 240;\n      const grow = () => {\n        box.style.width = `${(width += 20)}px`;\n        if (width < 560) requestAnimationFrame(grow);\n      };\n      grow();\n    });\n  },",
  props: {
    responsive: { maxIterations: 5 },
    onEvent: 'war-layout-loop',
    setup: (chart, target) => {
      const box = chart.parentElement!;
      button(target, 'Simulate a runaway parent', () => {
        let width = 240;
        const grow = () => {
          box.style.width = `${(width += 20)}px`;
          if (width < 560) requestAnimationFrame(grow);
        };
        grow();
      });
    },
  },
});
