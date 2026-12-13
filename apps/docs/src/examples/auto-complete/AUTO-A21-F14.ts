import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F14',
  'Programmatic highlight and scroll',
  'setHighlight and scrollToOption move the active option and bring it into view.',
  [],
  {
    actions: [
      ['Highlight Mexico', (f) => f.setHighlight('Mexico')],
      ['Scroll to Portugal', (f) => f.scrollToOption('Portugal')],
    ],
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.show();
    },
  },
);
