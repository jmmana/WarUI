import { radioGroupFeature } from '../../lib/radio-group-feature-example.js';

export default radioGroupFeature('RADI-A09-F08', {
  title: 'Locale switching at run time',
  text: 'Changing lang reformats the group and keeps the choice.',
  props: { value: 'a', options: [{ value: 'a', label: 'Fee', price: 1234.5 }] },
  setup({ element, button, watch }) {
    watch('war-locale-change');
    for (const lang of ['en', 'de', 'es'])
      button(lang, () => {
        element.lang = lang;
      });
  },
});
