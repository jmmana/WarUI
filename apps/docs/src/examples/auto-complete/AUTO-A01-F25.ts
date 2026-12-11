import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F25',
  'Dirty and touched state tracking',
  'dirty, touched and pristine update live; the log shows war-state-change.',
  [['value', 'Germany']],
  {
    options: countries,
    actions: [
      [
        'Read flags',
        (f) => ({ dirty: f.dirty, touched: f.touched, pristine: f.pristine }),
      ],
      [
        'Mark pristine',
        (f) => {
          f.markAsPristine();
          return { dirty: f.dirty };
        },
      ],
      [
        'Mark untouched',
        (f) => {
          f.markAsUntouched();
          return { touched: f.touched };
        },
      ],
    ],
  },
);
