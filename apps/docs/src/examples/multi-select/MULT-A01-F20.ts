import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F20',
  'Imperative Value API',
  'select(), deselect() and clear() change the selection from code and report whether it changed.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      ['select(Brazil)', (f) => ({ changed: f.select('Brazil') })],
      ['deselect(Brazil)', (f) => ({ changed: f.deselect('Brazil') })],
      ['clear()', (f) => ({ changed: f.clear() })],
    ],
  },
);
