import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F13',
  'Commit on Blur',
  'commitOnBlur stores typed text when focus leaves.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.commitOnBlur = true;
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
