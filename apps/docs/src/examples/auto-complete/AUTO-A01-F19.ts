import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F19',
  'Programmatic value API',
  'Methods show(), hide(), clear() and focus() plus the value property drive the field from code.',
  [],
  {
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      [
        'hide()',
        (f) => {
          f.hide();
        },
      ],
      [
        'clear()',
        (f) => {
          f.clear();
          return { value: f.value };
        },
      ],
      [
        'focus()',
        (f) => {
          f.focus();
        },
      ],
    ],
  },
);
