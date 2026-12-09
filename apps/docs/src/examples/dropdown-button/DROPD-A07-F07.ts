import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A07-F07',
  'Plural-aware messages',
  'The selection summary picks the right plural form.',
  {
    setup: ({ d, button }) => {
      d.lang = 'pl';
      d.multiple = true;
      d.pluralMessages = {
        one: '{count} plik',
        few: '{count} pliki',
        many: '{count} plików',
        other: '{count} pliku',
      };
      d.items = Array.from({ length: 6 }, (_, i) => ({
        id: `f${i}`,
        label: `Plik ${i + 1}`,
      }));
      for (const n of [1, 3, 5])
        button(`Select ${n}`, () => {
          d.values = d.items!.slice(0, n).map((item) => item.id);
        });
    },
    code: "d.lang = 'pl';\nd.multiple = true;\nd.pluralMessages = { one: '{count} plik', few: '{count} pliki', many: '{count} plików', other: '{count} pliku' };\nd.items = Array.from({ length: 6 }, (_, i) => ({ id: `f${i}`, label: `Plik ${i + 1}` }));\nfor (const n of [1, 3, 5])\n  button(`Select ${n}`, () => { d.values = d.items!.slice(0, n).map((item) => item.id); });",
  },
);
