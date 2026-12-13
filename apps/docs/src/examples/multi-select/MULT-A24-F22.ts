import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F22',
  'Safe paste-to-select parsing',
  'parsePaste strips markup and control characters and caps the tokens.',
  [['max-paste-tokens', '5']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Hostile paste',
        (f) => f.parsePaste('Apple, <b>Banana</b>;​ Cherry,Apple'),
      ],
      ['10 tokens', (f) => f.parsePaste('a,b,c,d,e,f,g,h,i,j')],
    ],
  },
);
