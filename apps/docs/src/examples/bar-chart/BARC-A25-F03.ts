import {
  barChartExample,
  months,
  note,
  button,
} from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A25-F03',
  title: 'Controlled Selection',
  description: 'One selection shared by the chart and your own list.',
  expectedBehavior:
    'Clicking a bar or a button updates both; single mode replaces the selection.',
  code: "  selectionMode: 'single', interaction: { controlledSelection: true },\n  setup: (chart, target) => {\n    const log = note(target, 'selected: none');\n    const apply = (keys: string[]) => {\n      chart.selectedKeys = keys;\n      log(`selected: ${keys.join(', ') || 'none'}`);\n    };\n    chart.addEventListener('war-selection-change', (event) => apply((event as CustomEvent).detail.keys));\n    for (const m of months) button(target, m.month, () => apply([`${m.month}|Sales`]));\n  },",
  props: {
    selectionMode: 'single',
    interaction: { controlledSelection: true },
    setup: (chart, target) => {
      const log = note(target, 'selected: none');
      const apply = (keys: string[]) => {
        chart.selectedKeys = keys;
        log(`selected: ${keys.join(', ') || 'none'}`);
      };
      chart.addEventListener('war-selection-change', (event) =>
        apply((event as CustomEvent).detail.keys),
      );
      for (const m of months)
        button(target, m.month, () => apply([`${m.month}|Sales`]));
    },
  },
});
