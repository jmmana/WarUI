import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F04',
  'Locale-aware sorting and search',
  'Swedish sorts Ä last; searching "ar" finds Ärna.',
  {
    attributes: [
      ['sort-items', true],
      ['searchable', true],
    ],
    setup: ({ drop, button }) => {
      drop.items = ['Zoe', 'Ärna', 'Adam'].map((label) => ({
        id: label,
        label,
      }));
      for (const lang of ['de', 'sv'])
        button(lang, () => {
          drop.lang = lang;
          drop.requestUpdate();
          void drop.show();
        });
    },
    code: "drop.items = ['Zoe', 'Ärna', 'Adam'].map((label) => ({ id: label, label }));\nfor (const lang of ['de', 'sv']) button(lang, () => { drop.lang = lang; drop.requestUpdate(); void drop.show(); });",
  },
);
