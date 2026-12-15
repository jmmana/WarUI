import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A12-F18',
  'Autocomplete inside modals, drawers and overlays',
  'portal="auto" lifts the list above a dialog, drawer or transformed ancestor.',
  [],
  {
    setup: (f) => {
      f.options = ['Lisbon', 'Madrid', 'Paris', 'Rome'];
      f.portal = 'auto';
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
