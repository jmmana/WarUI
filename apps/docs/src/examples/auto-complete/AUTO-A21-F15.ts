import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F15',
  'Framework-agnostic event delivery',
  'The same payload arrives as a war-* DOM event and through on()/off().',
  [],
  {
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.on('change', (d) => console.info('change', d));
    },
  },
);
