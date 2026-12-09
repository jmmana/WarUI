import { barChartExample, button, days } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A23-F22',
  title: 'Toolbar and Menu Theming',
  description: 'Toolbar tokens, parts and variants.',
  expectedBehavior:
    'The toolbar and menu take the tokens; focus rings stay in forced colors.',
  code: "  data: days, contextMenu: true, toolbar: { variant: 'floating' },\n  style: { '--war-barchart-toolbar-color': 'var(--war-color-primary)', '--war-barchart-toolbar-radius': '999px', '--war-barchart-toolbar-size': '34px' },\n  setup: (chart, target) => {\n    for (const variant of ['flat', 'outlined', 'floating'] as const) button(target, variant, () => (chart.toolbar = { variant }));\n  },",
  props: {
    data: days,
    contextMenu: true,
    toolbar: { variant: 'floating' },
    style: {
      '--war-barchart-toolbar-color': 'var(--war-color-primary)',
      '--war-barchart-toolbar-radius': '999px',
      '--war-barchart-toolbar-size': '34px',
    },
    setup: (chart, target) => {
      for (const variant of ['flat', 'outlined', 'floating'] as const)
        button(target, variant, () => (chart.toolbar = { variant }));
    },
  },
});
