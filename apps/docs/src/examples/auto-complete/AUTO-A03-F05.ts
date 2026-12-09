import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F05',
  'Width-Insensitive Matching',
  'ignore-width: the half-width "ABC" finds the full-width option "ＡＢＣ Tokyo".',
  [['ignore-width', true]],
  { options: ['ＡＢＣ Tokyo', 'ABC Osaka', 'Kyoto'] },
);
