import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default selectDemo(
  'SELE-A20-F23',
  'Drag to reorder chips',
  'Drag a chip onto another to rank your choices.',
  {
    options: weekdays,
    attributes: [multi],
    props: { reorderableValues: true, value: ['Mon', 'Tue', 'Wed'] },
    events: ['war-reorder'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
