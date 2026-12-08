import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F10',
  'Locale-aware sorting and labels',
  'sort-labels orders with the collator of the language.',
  {
    setup: ({ d, button }) => {
      d.items = ['Zebra', 'Öga', 'Apple', 'Orange'].map((label) => ({
        id: label,
        label,
      }));
      d.sortLabels = true;
      for (const lang of ['sv', 'de'])
        button(lang, () => {
          d.lang = lang;
        });
    },
    code: "d.items = ['Zebra', 'Öga', 'Apple', 'Orange'].map((label) => ({ id: label, label }));\nd.sortLabels = true;\nfor (const lang of ['sv', 'de'])\n  button(lang, () => { d.lang = lang; });",
  },
);
