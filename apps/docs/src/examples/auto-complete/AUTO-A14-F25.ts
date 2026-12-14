import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F25',
  'Multi-select persistence across pages and resets',
  'Selected tags keep their labels when the options are replaced by another page.',
  [['multiple', true]],
  {
    actions: [
      [
        'Load another page',
        (f) => {
          f.options = [{ id: 9, name: 'Page two item' }];
          return f.getSelectedKeys();
        },
      ],
    ],
    setup: (f) => {
      f.valueField = 'id';
      f.textField = 'name';
      f.options = [
        { id: 1, name: 'Page one item' },
        { id: 2, name: 'Another one' },
      ];
      f.addValue(1);
    },
  },
);
