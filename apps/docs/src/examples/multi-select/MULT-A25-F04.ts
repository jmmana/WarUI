import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A25-F04',
  'Transition table snapshot export',
  'exportTransitionTable lists states, events and transitions for the enabled features.',
  [
    ['max-selected', '3'],
    ['allow-create', true],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.label = 'Fruit';
    },
    actions: [['Export', (f) => f.exportTransitionTable()]],
  },
);
