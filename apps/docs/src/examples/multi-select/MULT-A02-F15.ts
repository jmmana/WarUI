import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F15',
  'Iterable inputs (Set, Map, generators)',
  'options accepts a Set; a Map would use keys as values and entries as labels.',
  [],
  {
    setup: (f) => {
      f.options = new Set(['Austria', 'Belgium', 'Chile']);
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
