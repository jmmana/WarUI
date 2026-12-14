import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A05-F23',
  'Cross-framework render-prop and slot APIs',
  'Row, header, footer, empty and loading templates are plain properties usable from every framework.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
      f.optionTemplate = (c) => 'Row ' + String(c.index + 1) + ': ' + c.label;
      f.noResultsTemplate = (q) => 'Nothing for ' + q;
    },
  },
);
