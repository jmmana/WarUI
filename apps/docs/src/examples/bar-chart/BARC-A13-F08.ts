import { barChartExample } from '../../lib/bar-chart-example.js';

export default barChartExample({
  featureId: 'BARC-A13-F08',
  title: 'Keyboard editing',
  description: 'Keyboard editing.',
  expectedBehavior:
    'Tab to a bar: arrows step by 1, Page keys by 10, Home and End jump.',
  code: "  editing: { enabled: true, step: 1, largeStep: 10, min: 0, max: 120 }, buttons: [['Focus February', (c) => c.focusBar('Feb')]],",
  props: {
    editing: { enabled: true, step: 1, largeStep: 10, min: 0, max: 120 },
    buttons: [['Focus February', (c) => c.focusBar('Feb')]],
  },
});
