import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A07-F07',
  'Plural-aware messages',
  'The heading picks the right plural form.',
  {
    setup: ({ d, button }) => {
      d.lang = 'pl';
      d.pluralMessages = {
        one: '{count} sekcja',
        few: '{count} sekcje',
        many: '{count} sekcji',
        other: '{count} sekcji',
      };
      for (const n of [1, 3, 5])
        button(`${n}`, () => {
          d.items = [
            { id: 'introduction', label: 'Wstęp' },
            { id: 'install', label: 'Instalacja' },
            { id: 'usage', label: 'Użycie' },
            { id: 'styling', label: 'Style' },
            { id: 'reference', label: 'Opis' },
          ].slice(0, n);
        });
    },
    code: "d.lang = 'pl';\nd.pluralMessages = { one: '{count} sekcja', few: '{count} sekcje', many: '{count} sekcji', other: '{count} sekcji' };\nfor (const n of [1, 3, 5])\n  button(`${n}`, () => { d.items = [{ id: 'introduction', label: 'Wstęp' }, { id: 'install', label: 'Instalacja' }, { id: 'usage', label: 'Użycie' }, { id: 'styling', label: 'Style' }, { id: 'reference', label: 'Opis' }].slice(0, n); });",
  },
);
