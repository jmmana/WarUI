import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A18-F23',
  'Pluralized overflow badge and chip ordering in RTL',
  'overflowLabel builds the +N badge text; in RTL the chips run right to left.',
  [
    ['multiple', true],
    ['maxVisibleTags', 1],
    ['dir', 'rtl'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
      f.overflowLabel = (n) => n + ' más';
      f.setValues(['Bogota', 'Lima', 'Quito']);
    },
  },
);
