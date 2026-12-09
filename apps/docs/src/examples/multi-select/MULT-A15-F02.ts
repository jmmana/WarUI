import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F02',
  'Submission Format Strategies',
  'serialize-mode chooses the encoding: multiple entries, one delimited string or JSON; the buttons switch it.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
    actions: [
      [
        'multiple',
        (f) => {
          f.serializeMode = 'multiple';
        },
      ],
      [
        'delimited',
        (f) => {
          f.serializeMode = 'delimited';
        },
      ],
      [
        'json',
        (f) => {
          f.serializeMode = 'json';
        },
      ],
    ],
  },
);
