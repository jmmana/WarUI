import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F07',
  'Cancelable before-events',
  'war-before-open, before-close and before-select expose preventDefault().',
  [],
  {
    setup: (f) => {
      f.options = ['One', 'Two'];
      f.addEventListener('war-before-select', (e) => {
        if ((e as CustomEvent<{ value: unknown }>).detail.value === 'Japan')
          e.preventDefault();
      });
    },
  },
);
