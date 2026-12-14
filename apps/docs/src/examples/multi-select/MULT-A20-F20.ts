import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F20',
  'URL query-string sync',
  'toUrlParam and fromUrlParam round-trip the value through csv, json or base64.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.value = ['Fruit 1', 'Fruit 2'];
    },
    actions: [
      ['csv', (f) => ({ text: f.toUrlParam('csv') })],
      ['base64', (f) => ({ text: f.toUrlParam('base64') })],
      [
        'Apply csv',
        (f) => {
          f.fromUrlParam('Fruit%203,Fruit%204');
          return { value: f.value };
        },
      ],
    ],
  },
);
