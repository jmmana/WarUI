import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A09-F10',
  'Locale-aware sorting and labels',
  'Labels sort by the rules of the chosen locale.',
  {
    setup: ({ s, log, button }) => {
      const labels = ['Zebra', 'Äpfel', 'apple', 'Item 10', 'Item 2'];
      for (const locale of ['de', 'sv'])
        button(`Sort for ${locale}`, () => {
          s.locale = locale;
          log(s.sortLabels(labels).join(', '));
        });
    },
    code: "const labels = ['Zebra', '\u00c4pfel', 'apple', 'Item 10', 'Item 2'];\nfor (const locale of ['de', 'sv']) button(`Sort for ${locale}`, () => { s.locale = locale; log(s.sortLabels(labels).join(', ')); });",
  },
);
