import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F16',
  'Consent gating and storage failure fallback',
  'setConsent false keeps history in memory only; recent-error reports storage failures.',
  [],
  {
    actions: [
      [
        'Grant consent',
        (f) => {
          f.setConsent(true);
          return f.addRecent('Stored');
        },
      ],
    ],
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = { maxItems: 5, namespace: 'demo-a20-consent' };
      f.setConsent(false);
    },
  },
);
