import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F18',
  'Batch edit mode staging',
  'The field keeps a staged value and the original; setValue stages, value reads back.',
  [],
  {
    actions: [
      [
        'Stage Grace',
        (f) => {
          f.value = 'grace';
          return f.value;
        },
      ],
    ],
    setup: (f) => {
      f.options = [
        { id: 'ada', name: 'Ada Lovelace' },
        { id: 'grace', name: 'Grace Hopper' },
        { id: 'alan', name: 'Alan Turing' },
      ];
      f.textField = 'name';
      f.valueField = 'id';
    },
  },
);
