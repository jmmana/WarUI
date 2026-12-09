import {
  barChartExample,
  twoSeries,
  note,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F19',
  title: 'CSS Parts API',
  description: 'Style the shadow parts from page CSS, including state parts.',
  expectedBehavior:
    'The rules below the chart restyle bars, selected bars, grid and legend.',
  code: "  series: twoSeries, legend: true, grid: true, selectionMode: 'multiple',\n  setup: (chart, target) => {\n    chart.classList.add('parts-demo');\n    const css = target.ownerDocument.createElement('style');\n    css.textContent = '.parts-demo::part(bar) { rx: 4; } .parts-demo::part(bar-selected) { fill: var(--war-color-warning); } .parts-demo::part(grid-line) { stroke-dasharray: 2 6; } .parts-demo::part(legend) { text-transform: uppercase; } .parts-demo::part(tick) { font-style: italic; }';\n    target.append(css);\n    note(target, css.textContent);\n  },",
  props: {
    series: twoSeries,
    legend: true,
    grid: true,
    selectionMode: 'multiple',
    setup: (chart, target) => {
      chart.classList.add('parts-demo');
      const css = target.ownerDocument.createElement('style');
      css.textContent =
        '.parts-demo::part(bar) { rx: 4; } .parts-demo::part(bar-selected) { fill: var(--war-color-warning); } .parts-demo::part(grid-line) { stroke-dasharray: 2 6; } .parts-demo::part(legend) { text-transform: uppercase; } .parts-demo::part(tick) { font-style: italic; }';
      target.append(css);
      note(target, css.textContent);
    },
  },
});
