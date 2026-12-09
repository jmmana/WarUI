import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F10',
  'Locale-aware sorting and labels',
  'sortItems orders labels with the collator of the language.',
  {
    setup: ({ d, button }) => {
      d.sortItems = true;
      d.items = ['Zebra', 'Öga', 'Apple', 'Orange'].map((label) => ({
        id: label,
        label,
      }));
      for (const lang of ['sv', 'de'])
        button(lang, () => {
          d.lang = lang;
          d.requestUpdate();
          void d.show();
        });
    },
    code: "d.sortItems = true;\nd.items = ['Zebra', 'Öga', 'Apple', 'Orange'].map((label) => ({ id: label, label }));\nfor (const lang of ['sv', 'de'])\n  button(lang, () => { d.lang = lang; d.requestUpdate(); void d.show(); });",
  },
);
