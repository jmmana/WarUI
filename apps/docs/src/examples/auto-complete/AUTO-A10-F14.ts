import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F14',
  'Type-to-jump in select-only mode',
  'editable false turns typing into a jump to the next option that starts with the typed letters.',
  [
    ['editable', false],
    ['typeaheadTimeout', 800],
  ],
  {
    setup: (f) => {
      f.options = [
        'Africa/Cairo',
        'Africa/Lagos',
        'America/Bogota',
        'America/Lima',
        'Asia/Tokyo',
      ];
    },
  },
);
