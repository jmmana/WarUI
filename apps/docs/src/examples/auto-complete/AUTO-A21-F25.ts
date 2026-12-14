import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A21-F25',
  'Controlled mode via events',
  'The host owns value and open: it sets them from war-change and war-open events.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta'];
      f.addEventListener('war-change', (e) => {
        f.value = String(
          (e as CustomEvent<{ value: unknown }>).detail.value ?? '',
        );
      });
    },
  },
);
