import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F20',
  'Motion tokens and reduced motion',
  'reduceMotion always switches animation off; auto follows prefers-reduced-motion.',
  [
    ['animation', 'fade'],
    ['reduceMotion', 'always'],
  ],
  {
    setup: (f) => {
      f.options = ['Bogota', 'Lima', 'Quito'];
    },
  },
);
