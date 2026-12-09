import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default selectDemo(
  'SELE-A20-F22',
  'Selected value order',
  'Chips follow click order, list order, label or priority.',
  {
    options: weekdays,
    attributes: [multi],
    actions: {
      'as clicked': (el) => (el.tagOrder = 'selection'),
      'list order': (el) => (el.tagOrder = 'list'),
      alphabetical: (el) => (el.tagOrder = 'label'),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
