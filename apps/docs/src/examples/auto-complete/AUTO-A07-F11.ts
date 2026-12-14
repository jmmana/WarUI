import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F11',
  'Overflow popover listing hidden tags',
  'overflowPopup turns +N into a button that lists the hidden tags with remove buttons.',
  [
    ['multiple', true],
    ['maxVisibleTags', 2],
    ['overflowPopup', true],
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
