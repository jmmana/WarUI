import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const metrics = Array.from({ length: 12 }, (_, i) => `Metric ${i + 1}`);

export default selectDemo(
  'SELE-A22-F08',
  'Tri-state select-all checkbox',
  'The checkbox is mixed when partly selected and toggles all or none.',
  {
    attributes: [multi, ['label', 'Metrics']],
    options: metrics,
    props: { selectAll: true, value: ['Metric 1', 'Metric 2'] },
    actions: {
      none: (el) => el.setValue([]),
      some: (el) => el.setValue(['Metric 1']),
      all: (el) => el.setValue(metrics),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
