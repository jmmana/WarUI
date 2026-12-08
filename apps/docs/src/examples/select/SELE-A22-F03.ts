import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F03',
  'Select-all button',
  'Select all adds every option in one change and is disabled when nothing is left.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: { selectAll: true, selectAllControl: 'button' },
    actions: {
      header: (el) => el.show(),
      'custom label': (el) => (el.messages = { selectAll: 'Take them all' }),
    },
    events: ['war-change', 'war-select-all'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
