import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F03',
  'Locale number formatting',
  'Counts and amounts follow the language of the element.',
  {
    setup: ({ d, button }) => {
      d.items = [
        { id: 'a', label: 'Orders', count: 1234567 },
        { id: 'b', label: 'Average', amount: 1234.5 },
      ];
      for (const lang of ['en-US', 'de-DE', 'es-CO'])
        button(lang, () => {
          d.lang = lang;
          d.requestUpdate();
          void d.show();
        });
    },
    code: "d.items = [{ id: 'a', label: 'Orders', count: 1234567 }, { id: 'b', label: 'Average', amount: 1234.5 }];\nfor (const lang of ['en-US', 'de-DE', 'es-CO'])\n  button(lang, () => { d.lang = lang; d.requestUpdate(); void d.show(); });",
  },
);
