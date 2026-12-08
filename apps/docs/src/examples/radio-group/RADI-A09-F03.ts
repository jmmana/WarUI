import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F03', {
  title: 'Locale number formatting',
  text: 'Prices follow the locale and compact notation.',
  props: {
    locale: 'de-DE',
    options: [{ value: 'a', label: 'Fund', price: 1234567 }],
  },
  setup({ element, button }) {
    button('Compact', () => {
      element.numberFormat = { notation: 'compact' };
    });
  },
});
