import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F16',
  'Inline type-ahead completion in RTL',
  'In RTL the ghost completion is accepted with ArrowLeft.',
  [
    ['autofill', 'ghost'],
    ['dir', 'rtl'],
  ],
  {
    setup: (f) => {
      f.options = ['القاهرة', 'القدس'];
    },
  },
);
