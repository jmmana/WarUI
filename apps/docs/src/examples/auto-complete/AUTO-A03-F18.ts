import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F18',
  'Custom Normaliser Pipeline',
  'A normaliser step maps ø to o before matching, so "orsted" finds Ørsted.',
  [],
  {
    options: ['Ørsted', 'Orsted Energy', 'Ålesund'],
    setup: (field) => {
      field.normalizer = (text: string) => text.replace(/ø/g, 'o');
    },
  },
);
