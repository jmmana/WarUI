import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F10',
  'Portal vs inline rendering',
  'portal="body" draws the list in the top layer so an overflow:hidden card cannot clip it.',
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
