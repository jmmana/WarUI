import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F24',
  'Editor persistence under row virtualization',
  'virtualScroll keeps a very long lookup list responsive while a grid recycles rows around it.',
  [['virtualScroll', true]],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 5000 },
        (_, i) => 'Option ' + String(i + 1),
      );
    },
  },
);
