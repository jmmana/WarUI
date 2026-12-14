import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F17',
  'Row-conditional editability and option disabling',
  'isOptionDisabled disables options for this row; disabledReasonField explains why.',
  [['disabledReasonField', 'why']],
  {
    setup: (f) => {
      f.options = [
        { id: 'ada', name: 'Ada Lovelace' },
        { id: 'grace', name: 'Grace Hopper', why: 'On leave' },
      ];
      f.textField = 'name';
      f.valueField = 'id';
      f.isOptionDisabled = (item) => (item as { id: string }).id === 'grace';
    },
  },
);
