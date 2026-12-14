import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F10',
  'Width-aware automatic overflow',
  'tagOverflow auto fits as many tags as the width allows and shows +N; overflow-change reports the hidden count.',
  [
    ['multiple', true],
    ['tagOverflow', 'auto'],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'name';
      f.options = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Hol'].map(
        (name) => ({ name }),
      );
      f.setValues(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Hol']);
    },
  },
);
