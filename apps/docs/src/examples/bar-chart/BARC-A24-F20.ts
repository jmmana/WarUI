import { barChartExample, button, twin } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A24-F20',
  title: 'Linked Brushing and Cross-Filtering',
  description: 'A selection on one chart filters or highlights another.',
  expectedBehavior:
    'Select months above: the lower chart re-filters; clearing restores it.',
  code: "  selectionMode: 'multiple', interaction: { rangeSelect: true },\n  setup: (chart, target) => {\n    const other = twin(target, { valueKey: 'costs' });\n    let mode: 'hide' | 'dim' = 'hide';\n    const apply = () => {\n      const categories = chart.selectedKeys.map((k) => k.split('|')[0]!);\n      other.interaction = categories.length ? { externalFilter: { categories, mode } } : undefined;\n    };\n    chart.addEventListener('war-selection-change', () => queueMicrotask(apply));\n    button(target, 'Highlight instead', () => { mode = mode === 'hide' ? 'dim' : 'hide'; apply(); });\n    button(target, 'Clear', () => chart.clearSelection());\n  },",
  props: {
    selectionMode: 'multiple',
    interaction: { rangeSelect: true },
    setup: (chart, target) => {
      const other = twin(target, { valueKey: 'costs' });
      let mode: 'hide' | 'dim' = 'hide';
      const apply = () => {
        const categories = chart.selectedKeys.map((k) => k.split('|')[0]!);
        other.interaction = categories.length
          ? { externalFilter: { categories, mode } }
          : undefined;
      };
      chart.addEventListener('war-selection-change', () =>
        queueMicrotask(apply),
      );
      button(target, 'Highlight instead', () => {
        mode = mode === 'hide' ? 'dim' : 'hide';
        apply();
      });
      button(target, 'Clear', () => chart.clearSelection());
    },
  },
});
