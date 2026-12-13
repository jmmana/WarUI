import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F25',
  'IME Composition and Separator Safety',
  'Separators are ignored while composing; a full-width comma commits the text before it.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
