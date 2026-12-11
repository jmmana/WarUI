import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F18',
  'Selection middleware',
  'Selection middleware rejects Brazil with a message and upper-cases the rest.',
  [],
  {
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.selectionMiddleware = [
        (v) =>
          v === 'Brazil'
            ? { reject: 'Not available' }
            : String(v).toUpperCase(),
      ];
      f.addEventListener('war-select-rejected', () => undefined);
    },
  },
);
