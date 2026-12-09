import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F10', {
  title: 'Locale-aware sorting and labels',
  text: 'Labels sort with the rules of the locale.',
  props: {
    sortBy: 'label',
    options: [
      { value: 'z', label: 'Zebra' },
      { value: 'o', label: 'Öl' },
    ],
  },
  setup({ element, button }) {
    for (const locale of ['de', 'sv'])
      button(locale, () => {
        element.locale = locale;
      });
  },
});
