import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F04',
  'Clear-all button',
  'Clear all empties the selection in one change.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: {
      showClearAll: true,
      value: ['Metric 1', 'Metric 2', 'Metric 3'],
    },
    actions: {
      'in footer': (el) => (el.actionsPosition = 'footer'),
      'in header': (el) => (el.actionsPosition = 'header'),
      'clearAll()': (el) => (el as unknown as { clearAll(): void }).clearAll(),
    },
    events: ['war-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
