import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F09', {
  title: 'Currency and unit localisation',
  text: 'Currency and units are placed as the locale expects.',
  props: {
    locale: 'fr-FR',
    currency: 'EUR',
    unit: 'kilometer',
    options: [{ value: 'a', label: 'Ride', price: 12, quantity: 5 }],
  },
});
