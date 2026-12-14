import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F22',
  'In-page performance debug overlay',
  'debugOverlay shows rendered rows, matches and the last filter time.',
  [
    ['debugOverlay', true],
    ['virtualScroll', true],
  ],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 20000 },
        (_, i) => 'Item ' + String(i + 1),
      );
    },
  },
);
