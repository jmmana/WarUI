import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F08',
  'Locale switching at run time',
  'Changing lang at run time reformats the menu.',
  {
    setup: async ({ d, button }) => {
      d.items = [
        {
          id: 'a',
          label: 'Next release',
          date: Date.UTC(2027, 2, 3, 12),
          amount: 9.5,
        },
      ];
      for (const lang of ['en', 'fr', 'ja'])
        button(lang, async () => {
          d.lang = lang;
          await d.updateComplete;
          d.requestUpdate();
          await d.show();
        });
    },
    code: "d.items = [{ id: 'a', label: 'Next release', date: Date.UTC(2027, 2, 3, 12), amount: 9.5 }];\nfor (const lang of ['en', 'fr', 'ja'])\n  button(lang, async () => { d.lang = lang; await d.updateComplete; d.requestUpdate(); await d.show(); });",
  },
);
