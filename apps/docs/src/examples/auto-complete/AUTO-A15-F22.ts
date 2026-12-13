import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F22',
  'Validity during async value hydration',
  'resolveValue looks up the label of a preset value; hydrating is true meanwhile and hydrated fires.',
  [
    ['value', '7'],
    ['valueField', 'id'],
    ['textField', 'name'],
    ['unresolvedPolicy', 'clear'],
  ],
  {
    setup: (f) => {
      f.options = [];
      f.resolveValue = (id) =>
        new Promise((resolve) =>
          setTimeout(
            () => resolve(id === '7' ? { id, name: 'Seven' } : undefined),
            800,
          ),
        );
    },
  },
);
