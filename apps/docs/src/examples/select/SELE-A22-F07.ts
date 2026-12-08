import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const regions = ['North', 'South', 'East', 'West'].flatMap((side) =>
  [1, 2, 3].map((n) => `${side} ${n}`),
);

export default selectDemo(
  'SELE-A22-F07',
  'Select-all scope with active search',
  'Type "north": select-all names how many results it will add and keeps the rest.',
  {
    attributes: [multi, ['label', 'Regions'], ['searchable', true]],
    options: regions,
    props: { selectAll: true, value: ['South 1'] },
    actions: {
      'scope filtered': (el) => (el.selectAllScope = 'filtered'),
      'scope all': (el) => (el.selectAllScope = 'all'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
