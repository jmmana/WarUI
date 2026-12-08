import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F09',
  'Currency and unit localisation',
  'Amounts can carry a currency or a unit.',
  {
    setup: ({ d }) => {
      d.lang = 'de-DE';
      d.items = [
        { id: 'introduction', label: 'Price', amount: 49.9, currency: 'EUR' },
        { id: 'install', label: 'Distance', amount: 12.4, unit: 'kilometer' },
      ];
    },
    code: "d.lang = 'de-DE';\nd.items = [{ id: 'introduction', label: 'Price', amount: 49.9, currency: 'EUR' }, { id: 'install', label: 'Distance', amount: 12.4, unit: 'kilometer' }];",
  },
);
