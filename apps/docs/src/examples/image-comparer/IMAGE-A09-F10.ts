import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A09-F10',
  'Locale-aware sorting and labels',
  'sortLabels() orders text by the rules of the locale.',
  {
    setup: ({ s, log, button }) => {
      button('Sort', () => {
        for (const locale of ['en', 'sv']) {
          s.locale = locale;
          log(
            `${locale}: ${s.sortLabels(['Zoe', 'Ärla', 'item 10', 'item 2']).join(', ')}`,
          );
        }
      });
    },
    code: "button('Sort', () => { for (const locale of ['en', 'sv']) { s.locale = locale; log(`${locale}: ${s.sortLabels(['Zoe', 'Ärla', 'item 10', 'item 2']).join(', ')}`); } });",
  },
);
