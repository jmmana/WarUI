import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F17',
  'Drag-and-drop tag reordering',
  'reorderable lets tags be dragged to a new place and fires tag-reorder.',
  [
    ['multiple', true],
    ['reorderable', true],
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
