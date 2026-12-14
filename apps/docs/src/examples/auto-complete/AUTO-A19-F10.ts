import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F10',
  'Swipe-to-dismiss gesture',
  'swipeToDismiss closes the sheet when the header is dragged past the threshold or fast enough.',
  [
    ['presentationMode', 'sheet'],
    ['swipeToDismiss', true],
    ['swipeDismissThreshold', 80],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Barranquilla', 'Cali', 'Lima', 'Quito'];
    },
  },
);
