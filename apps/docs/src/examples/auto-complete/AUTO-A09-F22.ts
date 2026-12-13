import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A09-F22',
  'RTL and bidirectional completion',
  'In RTL the ghost accept key is ArrowLeft and the hint follows the text direction.',
  [
    ['autofill', 'ghost'],
    ['dir', 'rtl'],
  ],
  {
    setup: (f) => {
      f.options = ['القاهرة', 'القدس', 'عمّان'];
    },
  },
);
