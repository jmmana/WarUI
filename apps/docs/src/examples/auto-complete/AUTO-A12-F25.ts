import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F25',
  'Portal into shadow DOM and iframe contexts',
  'getPortalContext reports document, shadow-root or iframe; the list stays in the same tree so its styles apply.',
  [],
  {
    setup: (f) => {
      f.options = ['Lisbon', 'Madrid', 'Paris', 'Rome'];
      f.portal = 'body';
    },
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      ['Portal context', async (f) => (await f.getPortalContext()).kind],
    ],
  },
);
