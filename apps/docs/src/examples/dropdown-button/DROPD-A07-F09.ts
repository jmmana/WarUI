import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F09',
  'Currency and unit localisation',
  'Amounts can carry a currency or a unit.',
  {
    setup: ({ d }) => {
      d.lang = 'de-DE';
      d.items = [
        { id: 'a', label: 'Price', amount: 49.9, currency: 'EUR' },
        { id: 'b', label: 'Distance', amount: 12.4, unit: 'kilometer' },
        { id: 'c', label: 'Weight', amount: 3, unit: 'kilogram' },
      ];
    },
    code: "d.lang = 'de-DE';\nd.items = [{ id: 'a', label: 'Price', amount: 49.9, currency: 'EUR' }, { id: 'b', label: 'Distance', amount: 12.4, unit: 'kilometer' }, { id: 'c', label: 'Weight', amount: 3, unit: 'kilogram' }];",
  },
);
