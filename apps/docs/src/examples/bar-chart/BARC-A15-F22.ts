import { barChartExample, twin } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A15-F22',
  title: 'Scoped and Nested Themes',
  description: 'Charts follow the nearest `data-war-theme` scope.',
  expectedBehavior:
    'The outer scope is dark, the inner one light; a chart theme beats both.',
  code: "  setup: (chart, target) => {\n    const outer = target.ownerDocument.createElement('div');\n    outer.dataset.warTheme = 'dark';\n    outer.style.cssText = 'background:var(--war-color-surface);padding:8px';\n    const inner = outer.cloneNode() as HTMLElement;\n    inner.dataset.warTheme = 'light';\n    target.append(outer);\n    outer.append(chart, inner);\n    twin(inner, {});\n    twin(inner, { appearance: { theme: 'high-contrast' } });\n  },",
  props: {
    setup: (chart, target) => {
      const outer = target.ownerDocument.createElement('div');
      outer.dataset.warTheme = 'dark';
      outer.style.cssText = 'background:var(--war-color-surface);padding:8px';
      const inner = outer.cloneNode() as HTMLElement;
      inner.dataset.warTheme = 'light';
      target.append(outer);
      outer.append(chart, inner);
      twin(inner, {});
      twin(inner, { appearance: { theme: 'high-contrast' } });
    },
  },
});
