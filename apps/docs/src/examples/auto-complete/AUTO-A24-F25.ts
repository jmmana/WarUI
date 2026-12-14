import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';
import { autoCompleteScopedCache } from '@warlockcode/warui';

export default warAutocompleteExample(
  'AUTO-A24-F25',
  'Scoped suggestion cache with purge',
  'Keys are hashed per scope; changing the scope purges the old entries.',
  [],
  {
    actions: [
      [
        'Cache then switch scope',
        () => {
          const c = autoCompleteScopedCache<string[]>({ scopeKey: 'user-1' });
          c.set('berlin', ['Berlin']);
          const hit = c.get('berlin');
          c.setScope('user-2');
          return { hit, keys: c.keys };
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
    },
  },
);
