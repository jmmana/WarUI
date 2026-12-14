import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A26-F02',
  'Viewable source synced to current configuration',
  'The source tab shows the element with the properties you set in the controls.',
  [
    ['placeholder', 'Pick one'],
    ['autoHighlight', true],
  ],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
    },
  },
);
